import SwiftUI
import WebKit
import WidgetKit
import Translation
import AVFoundation

@main
struct LexirillApp: App {
    @StateObject private var host = Host()
    var body: some Scene {
        WindowGroup {
            Reader(host:host)
                .onOpenURL { host.open($0) }
                .translationTask(host.configuration) { session in
                    await host.translate(session)
                }
                .sheet(item:$host.exportFile) { file in Share(url:file.url) }
        }
    }
}
struct ExportFile: Identifiable { let id = UUID(); let url: URL }
struct Share: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context:Context) -> UIActivityViewController {
        UIActivityViewController(activityItems:[url],applicationActivities:nil)
    }
    func updateUIViewController(_ controller:UIActivityViewController,context:Context) {}
}
struct Reader: UIViewRepresentable {
    let host: Host
    func makeUIView(context:Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.ignoresViewportScaleLimits = false
        config.userContentController.add(host,name:"loop")
        let view = WKWebView(frame:.zero, configuration:config)
        view.scrollView.pinchGestureRecognizer?.isEnabled = false
        view.navigationDelegate = host
        view.uiDelegate = host
        host.web = view
        if let page = Bundle.main.url(forResource:"index",withExtension:"html",subdirectory:"web") {
            view.loadFileURL(page,allowingReadAccessTo:page.deletingLastPathComponent())
        }
        return view
    }
    func updateUIView(_ view:WKWebView,context:Context) {}
}
@MainActor
final class Host: NSObject, ObservableObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, AVSpeechSynthesizerDelegate {
    weak var web: WKWebView?
    @Published var exportFile: ExportFile?
    @Published var configuration: TranslationSession.Configuration?
    private var job: (id:Int,text:String)?
    private var pendingWord: String?
    private var ready = false
    private let speaker = AVSpeechSynthesizer()
    private var active: AVSpeechUtterance?
    private let source = Locale.Language(identifier:"en")
    private var targets = [String:Locale.Language]()

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard let root = webView.window?.rootViewController else { completionHandler(false);return }
        let alert = UIAlertController(title: "Lexirill", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        root.present(alert, animated: true)
    }
    func webView(_ webView:WKWebView, decidePolicyFor action:WKNavigationAction, decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        decisionHandler(action.request.url?.isFileURL == true && action.request.url?.lastPathComponent == "index.html" ? .allow : .cancel)
    }
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) {
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false
        ready=true
        flushLink()
    }
    func open(_ url:URL) {
        guard url.scheme=="vocabloop" else {return}
        if url.host=="add" {pendingWord="add"}
        else if url.host=="word", UUID(uuidString:url.lastPathComponent) != nil {pendingWord=url.lastPathComponent}
        flushLink()
    }
    private func flushLink(){
        guard ready,let id=pendingWord else{return}
        web?.callAsyncJavaScript("window.openWord(value)", arguments:["value":id],in:nil,in:.page,completionHandler:nil)
        pendingWord=nil
    }
    private func reply(_ id:Int,_ value:Any = true,_ error:String=""){
        web?.callAsyncJavaScript("window.loopResult(id,value,error)",arguments:["id":id,"value":value,"error":error],in:nil,in:.page,completionHandler:nil)
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage){
        guard message.frameInfo.isMainFrame, let body=message.body as? String,
              let m=try? JSONSerialization.jsonObject(with:Data(body.utf8)) as? [String:Any],
              let id=m["id"] as? Int else{return}
        let text=m["text"] as? String ?? ""
        do {
            let folder=try SharedStorage.folder()
            let file=folder.appendingPathComponent("vocabulary-v15.json")
            switch m["op"] as? String {
            case "load":
                let old=folder.appendingPathComponent("vocabulary-v1.json")
                let url=FileManager.default.fileExists(atPath:file.path) ? file : old
                if FileManager.default.fileExists(atPath:url.path){reply(id,try String(contentsOf:url,encoding:.utf8))}else{reply(id,"")}
            case "save":
                guard let data=m["data"] as? String,let widgets=m["widgets"] as? String else {throw CocoaError(.fileWriteUnknown)}
                try Data(data.utf8).write(to:file,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
                try Data(widgets.utf8).write(to:folder.appendingPathComponent("widgets.json"),options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
                WidgetCenter.shared.reloadAllTimelines()
                reply(id)
            case "export":
                let url=FileManager.default.temporaryDirectory.appendingPathComponent("Lexirill.json")
                try Data((m["data"] as? String ?? "").utf8).write(to:url,options:.atomic)
                exportFile=ExportFile(url:url);reply(id)
            case "languages":
                Task {
                    let availability=LanguageAvailability()
                    for language in await availability.supportedLanguages {
                        let key=language.minimalIdentifier.replacingOccurrences(of:"_",with:"-")
                        if key.hasPrefix("en"){continue}
                        let status=await availability.status(from:source,to:language)
                        switch status {
                        case .installed,.supported: targets[key]=language
                        default: break
                        }
                    }
                    reply(id,Array(targets.keys))
                }
            case "translate":
                let key=m["target"] as? String ?? ""
                guard job == nil,let language=targets[key] else {reply(id,false,"Translation unavailable or busy. Please try again.");return}
                job=(id,text)
                if configuration?.target == language { configuration?.invalidate() }
                else { configuration = .init(source:source,target:language) }
            case "speak":
                let audio=AVAudioSession.sharedInstance()
                active=nil
                speaker.stopSpeaking(at:.immediate)
                speaker.delegate=self
                do {
                    try audio.setCategory(.playback,mode:.spokenAudio,options:.duckOthers)
                    try audio.setActive(true)
                    speaker.usesApplicationAudioSession=true
                } catch { speaker.usesApplicationAudioSession=false }
                let u=AVSpeechUtterance(string:text)
                u.voice=AVSpeechSynthesisVoice(language:"en-GB") ?? AVSpeechSynthesisVoice(language:"en-US")
                u.rate=AVSpeechUtteranceDefaultSpeechRate * 0.86
                active=u;speaker.speak(u);reply(id)
            default: reply(id,false,"Unknown action")
            }
        } catch { reply(id,false,error.localizedDescription) }
    }
    func translate(_ session:TranslationSession) async {
        guard let request=job else{return}
        defer { job=nil }
        do { let result=try await session.translate(request.text);reply(request.id,result.targetText) }
        catch {reply(request.id,false,error.localizedDescription)}
    }
    nonisolated func speechSynthesizer(_ synthesizer:AVSpeechSynthesizer,didFinish utterance:AVSpeechUtterance){
        let token=ObjectIdentifier(utterance)
        Task { @MainActor in
            guard let current=self.active,ObjectIdentifier(current)==token else{return}
            self.active=nil
            if self.speaker.usesApplicationAudioSession {try? AVAudioSession.sharedInstance().setActive(false,options:.notifyOthersOnDeactivation)}
        }
    }
}
