import { FormEvent, useEffect, useRef, useState } from "react";

type Stage = "idle" | "welcome" | "menu" | "active" | "goodbye" | "complete";
type Language = "km" | "en";
type ActivePanel = "schedule" | "notice" | "chat";
type ChatMessage = { role: "sophy" | "user"; text: string };

type SpeechRecognitionEventLike = {
  results: ArrayLike<{ 0: { transcript: string } }>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const MicIcon = ({ width = "16px", height = "16px" }: { width?: string; height?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" width={width} height={height} fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="8.25" y="3" width="7.5" height="12" rx="3.75" />
    <path d="M5.75 11.5a6.25 6.25 0 0 0 12.5 0M12 17.75V21M8.75 21h6.5" />
  </svg>
);

const SendIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m21 3-7.7 18-3.5-7-6.8-3.3L21 3Z" />
    <path d="m9.8 14 4.1-4.1" />
  </svg>
);

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M8 3v4M16 3v4M3 10h18" />
    <path d="M8 14h3M8 17h7" />
  </svg>
);

const LocationIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 11.5a8.5 8.5 0 0 1-9 8.48 9.5 9.5 0 0 1-3.7-.74L3 20l1.1-4.2A8.49 8.49 0 1 1 21 11.5Z" />
    <path d="M8 12h.01M12 12h.01M16 12h.01" />
  </svg>
);

const SparkIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2c.55 5.72 4.28 9.45 10 10-5.72.55-9.45 4.28-10 10C11.45 16.28 7.72 12.55 2 12 7.72 11.45 11.45 7.72 12 2Z" />
  </svg>
);

const copy = {
  en: {
    startConversation: "Start conversation",
    privacy: "Produced by the Department of Information Technology Development and Security © 2026",
    welcomeGreeting: "Hello! I’m your AI assistant. How can I help you?",
    goodbye: "Thank you! Wishing you all the best",
    listening: "Listening",
    ready: "SOPHY is ready",
    talk: "Talk to SOPHY",
    listeningHint: "I’m listening…",
    voiceHint: "Type or use your voice",
    stop: "To menu",
    intro: "Hello! I’m SOPHY. Ask me anything, and I’ll do my best to help.",
    response: "Thanks for your message. I’m here to help with your next question.",
    unsupported: "Voice input is not supported here. Please type your message.",
    captured: "Voice captured. Tap send when ready.",
    microphoneUnavailable: "Microphone unavailable. Check permission and try again.",
    listeningNotice: "Listening…",
    ask: "Ask SOPHY anything",
    messageLabel: "Message for SOPHY",
    stopListening: "Stop listening",
    startVoiceInput: "Start voice input",
    send: "Send message",
    start: "Start",
    chooseLanguage: "Choose language",
    skipWelcome: "Skip",
    modesTitle: "How can I help you today?",
    schedule: "Meeting schedule",
    scheduleSubtitle: "Your upcoming meetings",
    scheduleOne: "Team check-in",
    scheduleOneTime: "Today · 10:00 AM",
    scheduleTwo: "Project review",
    scheduleTwoTime: "Today · 2:30 PM",
    scheduleThree: "Weekly planning",
    scheduleThreeTime: "Tomorrow · 9:00 AM",
    notice: "Location finder",
    noticeSubtitle: "Important updates",
    noticeMessage: "Sorry! There isn't enough information yet. Please wait for further updates. Thank you for your understanding.",
    close: "To menu",
    endSession: "Home",
    backToMenu: "Home",
    toMenu: "To menu",
    openSchedule: "Open meeting schedule",
    openNotice: "Open notices and alerts",
    openChat: "Open chat with SOPHY",
    returnToMenu: "Return to mode selection",
  },
  km: {
    startConversation: "ចាប់ផ្តើមការសន្ទនា",
    privacy: "ផលិតដោយ នាយកដ្ឋានអភិវឌ្ឍន៍និងសុវត្ថិភាពព័ត៌មានវិទ្យា © 2026",
    welcomeGreeting: "ជម្រាបសួរ! នាងខ្ញុំជាជំនួយការបញ្ញាសិប្បនិម្មិត។ តើខ្ញុំអាចជួយអ្វីលោកអ្នកបាន?",
    goodbye: "សូមអរគុណ! សូមជូនពរឱ្យអ្នកជួបតែសំណាងល្អ",
    listening: "កំពុងស្តាប់",
    ready: "SOPHY រួចរាល់ហើយ",
    talk: "ជជែកជាមួយ SOPHY",
    listeningHint: "ខ្ញុំកំពុងស្តាប់…",
    voiceHint: "វាយសារ ឬប្រើសំឡេងរបស់អ្នក",
    stop: "ទៅផ្ទាំងមុខងារ",
    intro: "ជម្រាបសួរ! នាងខ្ញុំឈ្មោះ SOPHY។ សូមសួរអ្វីក៏បាន ខ្ញុំនឹងព្យាយាមជួយអ្នកឱ្យអស់ពីសមត្ថភាព។",
    response: "សូមអរគុណសម្រាប់សាររបស់អ្នក។ ខ្ញុំនៅទីនេះដើម្បីជួយឆ្លើយសំណួរបន្ទាប់របស់អ្នក។",
    unsupported: "មិនអាចប្រើការបញ្ចូលសំឡេងនៅទីនេះបានទេ។ សូមវាយសាររបស់អ្នក។",
    captured: "បានទទួលសំឡេងហើយ។ ចុចផ្ញើនៅពេលអ្នករួចរាល់។",
    microphoneUnavailable: "មិនអាចប្រើមីក្រូហ្វូនបានទេ។ សូមពិនិត្យការអនុញ្ញាត ហើយព្យាយាមម្តងទៀត។",
    listeningNotice: "កំពុងស្តាប់…",
    ask: "សួរ SOPHY អ្វីក៏បាន",
    messageLabel: "សារផ្ញើទៅ SOPHY",
    stopListening: "បញ្ឈប់ការស្តាប់",
    startVoiceInput: "ចាប់ផ្តើមបញ្ចូលសំឡេង",
    send: "ផ្ញើសារ",
    start: "ចាប់ផ្តើម",
    skipWelcome: "រំលង",
    modesTitle: "ថ្ងៃនេះ តើខ្ញុំអាចជួយអ្វីអ្នកបាន?",
    schedule: "កាលវិភាគប្រជុំ",
    scheduleSubtitle: "ការប្រជុំដែលនឹងមកដល់",
    scheduleOne: "ប្រជុំតាមដានក្រុម",
    scheduleOneTime: "ថ្ងៃនេះ · ម៉ោង ១០:០០ ព្រឹក",
    scheduleTwo: "ពិនិត្យគម្រោង",
    scheduleTwoTime: "ថ្ងៃនេះ · ម៉ោង ២:៣០ រសៀល",
    scheduleThree: "រៀបចំផែនការប្រចាំសប្តាហ៍",
    scheduleThreeTime: "ថ្ងៃស្អែក · ម៉ោង ៩:០០ ព្រឹក",
    notice: "ស្វែងរកទីតាំង",
    noticeSubtitle: "តើបន្ទប់ធ្វើការរបស់គាត់នៅឯណា?",
    noticeMessage: "សូមអភ័យទោស! មិនទាន់មានព័តមានគ្រប់គ្រាន់ទេ។ សូមរង់ចាំការធ្វើបច្ចុប្បន្នភាពបន្ថែម សូមអរគុណចំពោះការយោគយល់របស់អ្នក។",
    close: "ទៅផ្ទាំងមុខងារ",
    endSession: "ទំព័រដើម",
    backToMenu: "ទំព័រដើម",
    toMenu: "ទៅម៉ឺនុយ",
    openSchedule: "បើកកាលវិភាគប្រជុំ",
    openNotice: "បើកសេចក្តីជូនដំណឹង",
    openChat: "បើកការជជែកជាមួយ SOPHY",
    returnToMenu: "ត្រឡប់ទៅជម្រើសមុខងារ",
    chooseLanguage: "ជ្រើសរើសភាសា",
  },
} satisfies Record<Language, Record<string, string>>;

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    window.localStorage.getItem("sophy-language") === "km" ? "km" : "en",
  );
  const [stage, setStage] = useState<Stage>("idle");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [micNotice, setMicNotice] = useState("");
  const [showWelcomeGreeting, setShowWelcomeGreeting] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>("chat");
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const text = copy[language];

  useEffect(() => {
    window.localStorage.setItem("sophy-language", language);
  }, [language]);

  useEffect(() => {
    if (stage === "idle" || stage === "complete") return;
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    video.play().catch(() => {
      // Playback starts from the original user gesture in supported browsers.
    });
  }, [stage]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const beginSession = () => {
    setMessages([
      {
        role: "sophy",
        text: text.intro,
      },
    ]);
    setMicNotice("");
    setShowWelcomeGreeting(false);
    setActivePanel("chat");
    setStage("welcome");
  };

  const stopSession = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setStage("goodbye");
  };

  const openPanel = (panel: ActivePanel) => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setActivePanel(panel);
    setStage("active");
  };

  const returnToMenu = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setStage("menu");
  };

  const startListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const browserWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setMicNotice(text.unsupported);
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === "km" ? "km-KH" : "en-US";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setMessage((current) => `${current}${current ? " " : ""}${transcript}`);
      setMicNotice(text.captured);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setMicNotice(text.microphoneUnavailable);
    };
    recognitionRef.current = recognition;
    setMicNotice(text.listeningNotice);
    setIsListening(true);
    recognition.start();
  };

  const submitMessage = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    setMessages((current) => [
      ...current,
      { role: "user", text: trimmed },
      { role: "sophy", text: text.response },
    ]);
    setMessage("");
    setMicNotice("");
  };

  const sharedVideoProps = {
    playsInline: true,
    controls: false,
    disablePictureInPicture: true,
    controlsList: "nodownload nofullscreen noremoteplayback",
    onContextMenu: (event: React.MouseEvent<HTMLVideoElement>) => event.preventDefault(),
  };

  return (
    <main className="screen">
      <section className={`portrait-app stage-${stage}`} aria-live="polite" lang={language === "km" ? "km" : "en"}>
        <div className="language-switch" role="group" aria-label={text.chooseLanguage}>
          <button type="button" aria-pressed={language === "km"} onClick={() => setLanguage("km")}>
            ខ្មែរ
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>
            EN
          </button>
        </div>
        {stage === "idle" && (
          <div className="landing">
            <video
              className="landing-video"
              src="/videos/sophy-welcome.mp4"
              poster="/images/sophy-cover.jpg"
              muted
              preload="metadata"
              {...sharedVideoProps}
            />
            <div className="landing-scrim" />
            <header className="brand">
              <span>
                <strong>
                  <MicIcon />
                   SOPHY 
                </strong>
              </span>
            </header>
            <div className="landing-content">
              <button className="start-button" type="button" onClick={beginSession}>
                {text.startConversation}
              </button>

              <small className="privacy">{text.privacy}</small>
            </div>
          </div>
        )}

        {(stage === "welcome" || stage === "goodbye") && (
          <div className="cinematic">
            <video
              ref={videoRef}
              key={stage}
              src={stage === "welcome" ? "/videos/sophy-welcome.mp4" : "/videos/sophy-goodbye.mp4"}
              preload="auto"
              {...sharedVideoProps}
              onLoadedMetadata={(event) => {
                if (stage !== "welcome") return;
                setShowWelcomeGreeting(false);
                event.currentTarget.pause();
                event.currentTarget.currentTime = 0;
                event.currentTarget.play().catch(() => {
                  // The stage effect also attempts playback from the initiating click.
                });
              }}
              onTimeUpdate={(event) => {
                if (stage === "welcome" && event.currentTarget.currentTime >= 0.5) {
                  setShowWelcomeGreeting(true);
                }
              }}
              onEnded={() => setStage(stage === "welcome" ? "menu" : "idle")}
            />
            {stage === "welcome" && showWelcomeGreeting && (
              <p className="welcome-greeting">
                {text.welcomeGreeting}
              </p>
            )}
            {stage === "welcome" && (
              <button
                className="cinematic-action"
                type="button"
                onClick={() => setStage("menu")}
                aria-label={text.skipWelcome}
              >
                {text.skipWelcome}
              </button>
            )}
            {stage === "goodbye" && (
              <p className="goodbye-message">{text.goodbye}</p>
            )}
          </div>
        )}

        {stage === "menu" && (
          <div className="mode-menu">
            <div className="mode-menu-header">
              <span className="mode-menu-kicker">SOPHY</span>
              <h1>{text.modesTitle}</h1>
            </div>
            <div className="mode-options">
              <button
                className="mode-option mode-option-schedule"
                type="button"
                onClick={() => openPanel("schedule")}
                aria-label={text.openSchedule}
              >
                <span className="mode-option-icon" aria-hidden="true"><CalendarIcon /></span>
                <span><strong>{text.schedule}</strong><small>{text.scheduleSubtitle}</small></span>
                <span className="mode-option-arrow" aria-hidden="true">↗</span>
              </button>
              <button
                className="mode-option mode-option-notice"
                type="button"
                onClick={() => openPanel("notice")}
                aria-label={text.openNotice}
              >
                <span className="mode-option-icon" aria-hidden="true"><LocationIcon /></span>
                <span><strong>{text.notice}</strong><small>{text.noticeSubtitle}</small></span>
                <span className="mode-option-arrow" aria-hidden="true">↗</span>
              </button>
              <button
                className="mode-option mode-option-chat"
                type="button"
                onClick={() => openPanel("chat")}
                aria-label={text.openChat}
              >
                <span className="mode-option-icon" aria-hidden="true"><ChatIcon /></span>
                <span><strong>{text.talk}</strong><small>{text.voiceHint}</small></span>
                <span className="mode-option-arrow" aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        )}

        {stage === "active" && (
          <div className="active-session">
            <div className="processing-video">
              <video
                ref={videoRef}
                src="/videos/sophy-processing.mp4"
                autoPlay
                loop
                preload="auto"
                {...sharedVideoProps}
              />
              {activePanel === "chat" && (
                <div className="session-status">
                  <span />
                  {isListening ? text.listening : text.ready}
                </div>
              )}
            </div>

            {activePanel === "chat" && <div className="conversation-panel">
              <div className="panel-heading">
                <div>
                  <strong>{text.talk}</strong>
                  <small>{isListening ? text.listeningHint : text.voiceHint}</small>
                </div>
                <div className="panel-action-buttons">
                  <button className="home-button" type="button" onClick={stopSession}>
                    {text.endSession}
                  </button>
                  <button className="to-menu-button" type="button" onClick={returnToMenu}>
                    {text.toMenu}
                  </button>
                </div>
              </div>
              <div className="message-list" ref={messageListRef} aria-live="polite">
                {messages.map((chatMessage, index) => (
                  <div
                    className={`chat-row ${chatMessage.role === "user" ? "chat-row-user" : ""}`}
                    key={`${chatMessage.role}-${index}`}
                  >
                    {chatMessage.role === "sophy" && <span className="chat-avatar">S</span>}
                    <p className="chat-bubble">{chatMessage.text}</p>
                  </div>
                ))}
              </div>
              <div className="composer-area">
                <div className="composer-controls">
                  <div className="composer-frame">
                    <form className="composer" onSubmit={submitMessage}>
                      <button
                        className={`mic-button ${isListening ? "is-listening" : ""}`}
                        type="button"
                        onClick={startListening}
                        aria-label={isListening ? text.stopListening : text.startVoiceInput}
                        aria-pressed={isListening}
                      >
                        <MicIcon />
                      </button>
                      <input
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder={isListening ? text.listeningNotice : text.ask}
                        aria-label={text.messageLabel}
                      />
                      <button
                        className="send-button"
                        type="submit"
                        disabled={!message.trim()}
                        aria-label={text.send}
                      >
                        <SendIcon />
                      </button>
                    </form>
                  </div>
                </div>
                {micNotice && <p className="mic-notice">{micNotice}</p>}
              </div>
            </div>}

            {activePanel !== "chat" && (
              <section className={`information-panel information-panel-${activePanel}`} aria-labelledby="information-title">
                <div className="panel-heading">
                  <div>
                    <strong id="information-title">{activePanel === "schedule" ? text.schedule : text.notice}</strong>
                    <small>{activePanel === "schedule" ? text.scheduleSubtitle : text.noticeSubtitle}</small>
                  </div>
                  <div className="panel-action-buttons">
                    <button className="home-button" type="button" onClick={stopSession}>
                      {text.endSession}
                    </button>
                    <button className="to-menu-button" type="button" onClick={returnToMenu}>
                      {text.toMenu}
                    </button>
                  </div>
                </div>
                {activePanel === "schedule" ? (
                  <ul className="schedule-list">
                    <li><strong>{text.scheduleOne}</strong><span>{text.scheduleOneTime}</span></li>
                    <li><strong>{text.scheduleTwo}</strong><span>{text.scheduleTwoTime}</span></li>
                    <li><strong>{text.scheduleThree}</strong><span>{text.scheduleThreeTime}</span></li>
                  </ul>
                ) : (
                  <p className="notice-message">{text.noticeMessage}</p>
                )}
              </section>
            )}
          </div>
        )}

        {stage === "complete" && (
          <div className="complete">
            <img src="/images/sophy-cover.jpg" alt="" />
            <div className="complete-scrim" />
            <div className="complete-content">
              <button className="start-button" type="button" onClick={beginSession}>
                {text.start}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
