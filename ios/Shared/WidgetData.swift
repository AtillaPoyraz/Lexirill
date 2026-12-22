import Foundation

enum SharedStorage {
    static let widgetKind = "VocabLoopWordWidget"
    static let exampleWidgetKind = "VocabLoopExampleWidget"
    static func folder() throws -> URL {
        guard let group = Bundle.main.object(forInfoDictionaryKey:"LexirillAppGroup") as? String,
              let url = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)
        else { throw CocoaError(.fileNoSuchFile) }
        return url
    }
}
struct ProjectedWord: Codable {
    let id, term, definition, example, synonyms, phonetic, partOfSpeech: String
    static let preview = ProjectedWord(id: "preview", term: "feasible", definition: "Possible and practical to carry out.", example: "The plan was feasible within the budget.", synonyms: "possible", phonetic: "", partOfSpeech: "adjective")
}
struct Snapshot: Codable {
    let pools: [[ProjectedWord]]
    let minutes: Int
    let language: String
    func entryWord(_ date: Date) -> ProjectedWord? {
        guard minutes > 0, !pools.isEmpty else { return nil }
        let local = Int(date.timeIntervalSince1970) + TimeZone.current.secondsFromGMT(for: date)
        let index = local / (minutes * 60)
        let pool = pools[index % pools.count]
        return pool.isEmpty ? nil : pool[(index / pools.count) % pool.count]
    }
}
extension String { var isBlank: Bool { trimmingCharacters(in:.whitespacesAndNewlines).isEmpty } }
