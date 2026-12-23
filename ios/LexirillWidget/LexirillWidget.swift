import SwiftUI
import WidgetKit

struct VocabEntry: TimelineEntry {
    let date: Date
    let word: ProjectedWord?
    let language: String
    var unavailable = false
}
struct VocabProvider: TimelineProvider {
    func placeholder(in context: Context) -> VocabEntry {
        VocabEntry(date: Date(), word: .preview, language: "EN")
    }
    func getSnapshot(in context: Context, completion: @escaping (VocabEntry) -> Void) {
        if context.isPreview { completion(placeholder(in: context)); return }
        completion(entries()[0])
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<VocabEntry>) -> Void) {
        let cards = entries()
        completion(Timeline(entries: cards, policy: cards.count > 1 ? .atEnd : .after(Date().addingTimeInterval(900))))
    }
    private func entries() -> [VocabEntry] {
        var date = Date()
        do {
            let url = try SharedStorage.folder().appendingPathComponent("widgets.json")
            let data = try JSONDecoder().decode(Snapshot.self, from: Data(contentsOf: url))
            guard [5,10,15,30,60,180,360,720,1440].contains(data.minutes) else { throw CocoaError(.fileReadCorruptFile) }
            var cards = [VocabEntry]()
            for _ in 0...max(7,min(96,2880/data.minutes)) {
                cards.append(VocabEntry(date: date,word: data.entryWord(date),language: data.language))
                let local = Int(date.timeIntervalSince1970) + TimeZone.current.secondsFromGMT(for: date)
                let step = data.minutes * 60
                let next = Date(timeIntervalSince1970: Double(Int(date.timeIntervalSince1970) + step - local % step))
                date = data.minutes == 1440 ? (Calendar.current.date(byAdding: .day, value: 1, to: Calendar.current.startOfDay(for: date)) ?? next) : next
            }
            return cards
        } catch { return [VocabEntry(date: date,word: nil,language: "EN", unavailable: true)] }
    }
}
struct VocabWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: VocabEntry

    private var link: URL? {
        if let word = entry.word { return URL(string: "lexirill://word/\(word.id)") }
        return URL(string: "lexirill://add")
    }

    private var emptyMessage: String {
        entry.unavailable ? "Open Lexirill" : "Add word"
    }

    var body: some View {
        Group {
            switch family {
            case .accessoryInline:
                if let word = entry.word {
                    Text("\(word.displayTerm) · \(word.definition)")
                } else { Label(emptyMessage, systemImage: "book") }
            case .accessoryRectangular:
                lockCard.padding(.horizontal, 2)
            case .systemLarge:
                largeCard.padding(17)
            case .systemMedium:
                homeCard(showExample: true).padding(14)
            default:
                homeCard(showExample: false).padding(14)
            }
        }
        .containerBackground(for: .widget) {
            Color(red: 0.08, green: 0.15, blue: 0.23)
        }
        .widgetURL(link)
    }

    private var lockCard: some View {
        VStack(alignment: .leading, spacing: 1) {
            if let word = entry.word {
                Text(word.displayTerm)
                    .font(.system(size: 16, weight: .heavy, design: .rounded))
                    .widgetAccentable()
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                Text(word.definition).font(.system(size: 12, weight: .semibold))
                    .lineLimit(2).minimumScaleFactor(0.75)
            } else {
                Label(emptyMessage, systemImage: "book.closed").font(.headline).lineLimit(1)
                Text(entry.unavailable ? "Check storage" : "Your vocabulary").font(.caption2).lineLimit(2)
            }
        }
        .foregroundStyle(.primary)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    // A true large (systemLarge) Home Screen family, not an oversized lock accessory.
    private var largeCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Label { Text("Lexirill") } icon: { Image("BrandMark").resizable().scaledToFit().frame(width: 19, height: 19) }
                    .font(.caption.weight(.bold))
                    .foregroundStyle(Color(red: 0.79, green: 0.94, blue: 0.48))
                    .widgetAccentable()
                Spacer()
                Text(entry.language)
                    .font(.caption.weight(.bold))
                    .foregroundStyle(.white.opacity(0.8))
            }
            if let word = entry.word {
                Text("CURRENT WORD")
                    .font(.caption2.weight(.semibold))
                    .tracking(1.1).foregroundStyle(.white.opacity(0.7))
                Text(word.displayTerm)
                    .font(.system(size: 33, weight: .bold, design: .rounded))
                    .lineLimit(2).minimumScaleFactor(0.6)
                    .foregroundStyle(.white).widgetAccentable()
                if !word.phonetic.isBlank || !word.partOfSpeech.isBlank {
                    Text([word.phonetic, word.partOfSpeech].filter { !$0.isBlank }.joined(separator: " · "))
                        .font(.caption).lineLimit(1).foregroundStyle(.white.opacity(0.65))
                }
                Text(word.definition)
                    .font(.system(size: 19, weight: .semibold))
                    .foregroundStyle(.white)
                    .lineLimit(4).minimumScaleFactor(0.72)
                    .layoutPriority(2)
                if !word.example.isBlank {
                    Divider().overlay(.white.opacity(0.22))
                    Text("EXAMPLE")
                        .font(.caption2.weight(.bold)).foregroundStyle(.white.opacity(0.7))
                    Text(word.example)
                        .font(.subheadline.italic()).foregroundStyle(.white.opacity(0.9))
                        .lineLimit(3).minimumScaleFactor(0.75)
                }
                Spacer(minLength: 0)
                if !word.synonyms.isBlank {
                    Text("SYNONYMS")
                        .font(.caption2.weight(.bold)).foregroundStyle(.white.opacity(0.7))
                    Text(word.synonyms)
                        .font(.caption.weight(.medium))
                        .foregroundStyle(Color(red: 0.79, green: 0.94, blue: 0.48))
                        .lineLimit(2).minimumScaleFactor(0.8)
                }
            } else {
                Spacer()
                Text(emptyMessage).font(.title2.bold()).foregroundStyle(.white)
                Text(entry.unavailable ? "Check App Groups." : "See your words here.")
                    .font(.subheadline).foregroundStyle(.white.opacity(0.75))
                Spacer()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    private func homeCard(showExample: Bool) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Label { Text("Lexirill") } icon: { Image("BrandMark").resizable().scaledToFit().frame(width: 19, height: 19) }
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(Color(red: 0.79, green: 0.94, blue: 0.48))
                    .widgetAccentable()
                Spacer(minLength: 2)
                if showExample { Text(entry.language).font(.caption2.bold()).foregroundStyle(.white.opacity(0.75)) }
            }
            Spacer(minLength: 2)
            if let word = entry.word {
                Text(word.displayTerm).font(.system(.title2, design: .rounded, weight: .bold))
                    .lineLimit(1).minimumScaleFactor(0.65).foregroundStyle(.white)
                if !word.phonetic.isBlank && showExample { Text(word.phonetic).font(.caption2).foregroundStyle(.white.opacity(0.7)).lineLimit(1) }
                Text(word.definition)
                    .font(.caption.weight(.medium)).foregroundStyle(.white)
                    .lineLimit(showExample ? 3 : 4).minimumScaleFactor(0.72)
                if showExample && !word.example.isBlank {
                    Text(word.example).font(.caption2).italic().foregroundStyle(.white.opacity(0.7)).lineLimit(1)
                }
            } else {
                Text(emptyMessage).font(.headline).foregroundStyle(.white)
                Text(entry.unavailable ? "Check App Groups." : "See your words here.").font(.caption).foregroundStyle(.white.opacity(0.75))
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

struct LexirillWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: SharedStorage.widgetKind, provider: VocabProvider()) { entry in
            VocabWidgetView(entry: entry)
        }
        .configurationDisplayName("Lexirill · Word")
        .description("Study your words in your chosen language.")
        .supportedFamilies([.accessoryRectangular, .accessoryInline, .systemSmall, .systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}


/// The companion widget deliberately uses the same entry and provider as the
/// original card. The source, definition language, rotation interval and
/// deterministic slot selection are shared; WidgetKit can render them separately.
struct LexirillExampleView: View {
    let entry: VocabEntry

    private var link: URL? {
        if let word = entry.word { return URL(string: "lexirill://word/\(word.id)") }
        return URL(string: "lexirill://add")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if let word = entry.word {
                // Include the actual word, so even a delayed companion render
                // remains understandable rather than showing an unrelated sentence.
                HStack(spacing: 3) {
                    Image(systemName: "text.quote")
                        .font(.system(size: 10, weight: .semibold))
                        .accessibilityHidden(true)
                    Text(word.displayTerm)
                        .font(.system(size: 12, weight: .bold, design: .rounded))
                        .lineLimit(1).minimumScaleFactor(0.72)
                }
                .widgetAccentable()

                if !word.example.isBlank {
                    Text(word.example)
                        .font(.system(size: 12, weight: .medium))
                        .lineLimit(3)
                        .minimumScaleFactor(0.72)
                        .layoutPriority(1)
                } else {
                    Text("Tap to add an example.")
                        .font(.system(size: 11, weight: .medium))
                        .lineLimit(3)
                        .minimumScaleFactor(0.75)
                }
            } else {
                Label("Example", systemImage: "text.quote")
                    .font(.system(size: 12, weight: .bold))
                    .widgetAccentable()
                    .lineLimit(1)
                Text(entry.unavailable ? "Check storage" : "Add your first word")
                    .font(.system(size: 12, weight: .medium))
                    .lineLimit(2)
            }
        }
        .padding(.horizontal, 2)
        .foregroundStyle(.primary)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .containerBackground(for: .widget) {
            Color(red: 0.08, green: 0.15, blue: 0.23)
        }
        .widgetURL(link)
    }
}

struct LexirillExampleWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: SharedStorage.exampleWidgetKind, provider: VocabProvider()) { entry in
            LexirillExampleView(entry: entry)
        }
        .configurationDisplayName("Lexirill · Example")
        .description("An example for the current word. Place beside Word.")
        .supportedFamilies([.accessoryRectangular])
        .contentMarginsDisabled()
    }
}

@main
struct LexirillWidgetBundle: WidgetBundle {
    var body: some Widget {
        LexirillWidget()
        LexirillExampleWidget()
    }
}
