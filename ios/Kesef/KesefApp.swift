import SwiftUI
import LocalAuthentication
import WebKit

@main
struct KesefApp: App {
    var body: some Scene {
        WindowGroup { RootView() }
    }
}

struct RootView: View {
    @Environment(\.scenePhase) private var phase
    @State private var open = false
    @State private var started = false
    @State private var asking = false
    @State private var failed = false
    @State private var covered = false
    @State private var awaySince: Date? = nil

    /// כמה זמן אפשר לצאת מהאפליקציה ולחזור בלי Face ID נוסף.
    private let grace: TimeInterval = 5 * 60

    var body: some View {
        ZStack {
            Color(red: 0.024, green: 0.16, blue: 0.09).ignoresSafeArea()
            if started {
                SiteView()
                    .opacity(open && !covered ? 1 : 0)
                    .allowsHitTesting(open && !covered)
            }
            if !open || covered {
                LockCover(failed: failed && !open)
                    .contentShape(Rectangle())
                    .onTapGesture { if !open && !asking { authenticate() } }
            }
        }
        .onAppear { authenticate() }
        .onChange(of: phase) { _, phase in
            switch phase {
            case .background:
                // יוצאים באמת מהאפליקציה: מתחילים לספור את זמן החסד.
                if awaySince == nil { awaySince = Date() }
                covered = true
            case .inactive:
                // מרכז ההתראות, מחליף האפליקציות או חלון ה-Face ID עצמו:
                // מסתירים את המסך, אבל לא מבקשים זיהוי מחדש.
                if open { covered = true }
            case .active:
                covered = false
                if let since = awaySince, Date().timeIntervalSince(since) > grace {
                    open = false
                }
                awaySince = nil
                if !open { authenticate() }
            @unknown default:
                break
            }
        }
    }

    private func authenticate() {
        if asking { return }
        asking = true
        failed = false
        let ctx = LAContext()
        ctx.localizedCancelTitle = "ביטול"
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "פתיחת הכסף שלי") { ok, _ in
            DispatchQueue.main.async {
                asking = false
                if ok {
                    started = true
                    open = true
                    failed = false
                } else {
                    open = false
                    failed = true
                }
            }
        }
    }
}

struct LockCover: View {
    var failed: Bool
    var body: some View {
        VStack(spacing: 18) {
            ZStack {
                Circle().fill(Color(red: 0.10, green: 0.42, blue: 0.27))
                Image(systemName: "faceid")
                    .font(.system(size: 36, weight: .regular))
                    .foregroundStyle(.white)
            }
            .frame(width: 84, height: 84)
            Text("הכסף שלי")
                .font(.system(size: 28, weight: .bold))
                .foregroundStyle(.white)
            if failed {
                Text("הזיהוי לא הצליח. נגיעה מנסה שוב, ואפשר גם את קוד האייפון.")
                    .font(.system(size: 16))
                    .foregroundStyle(.white.opacity(0.82))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 36)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(red: 0.024, green: 0.16, blue: 0.09))
    }
}

struct SiteView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.websiteDataStore = .default()
        let web = WKWebView(frame: .zero, configuration: config)
        web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KesefIOS"
        web.allowsBackForwardNavigationGestures = true
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        if let url = URL(string: "https://enoshc.github.io/kesef/") {
            web.load(URLRequest(url: url))
        }
        return web
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
