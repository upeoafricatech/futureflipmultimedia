import type { PolicyBlock, PolicySection } from "@/components/public/policy-document";

export const cookiePolicyUpdated = "12 December 2026";

const p = (text: string): PolicyBlock => ({ kind: "p", text });
const list = (items: string[]): PolicyBlock => ({ kind: "list", items });

export const cookiePolicySections: PolicySection[] = [
  {
    heading: "Introduction",
    blocks: [
      p(
        "At Future Flip Multimedia, we are committed to providing an engaging, secure, personalised and seamless digital experience while respecting your privacy and your choices regarding the use of personal information.",
      ),
      p(
        "This Cookie Policy explains how Future Flip Multimedia uses cookies, local storage, service workers, tracking technologies and other similar mechanisms when you access [futureflipmultimedia.com](https://www.futureflipmultimedia.com), our Progressive Web Application (PWA), and associated digital services.",
      ),
      p(
        "These technologies help us deliver essential platform functionality, improve performance, personalise entertainment experiences, facilitate secure payments, maintain voting integrity and understand how users interact with our services.",
      ),
      p(
        "This Cookie Policy should be read alongside our [Privacy Policy](/privacy) and [Terms and Conditions](/terms), which provide further information about our data processing practices and your applicable rights.",
      ),
    ],
  },
  {
    heading: "What Are Cookies?",
    blocks: [
      p(
        "Cookies are small text files that may be placed on your device when you visit a website or interact with an online service.",
      ),
      p(
        "They allow websites and applications to recognise browsers, maintain user sessions, remember preferences and support various technical and operational functions.",
      ),
      p(
        "Cookies may contain unique identifiers, session information, preference settings or other information associated with your interaction with a digital platform.",
      ),
      p(
        "Some cookies are necessary for a website to function correctly, while others support optional features such as personalisation, analytics, advertising and audience engagement.",
      ),
      p(
        "Cookies do not ordinarily provide unrestricted access to your device, personal files or other information stored outside the relevant browser environment.",
      ),
    ],
  },
  {
    heading: "Similar Technologies We May Use",
    blocks: [
      p(
        "As a modern digital entertainment platform and Progressive Web Application, Future Flip Multimedia may use technologies beyond traditional browser cookies.",
      ),
      p("These may include:"),
    ],
    subsections: [
      {
        heading: "3.1 Local Storage",
        blocks: [
          p(
            "Local storage allows certain information to remain stored within your browser or application environment across multiple visits.",
          ),
          p(
            "It may be used to remember preferences, display settings, application configurations and other information that supports a consistent user experience.",
          ),
        ],
      },
      {
        heading: "3.2 Session Storage",
        blocks: [
          p("Session storage temporarily retains information during an active browsing session."),
          p(
            "It may support navigation, temporary form information, interface functionality and other session-specific activities.",
          ),
        ],
      },
      {
        heading: "3.3 IndexedDB",
        blocks: [
          p(
            "IndexedDB is a browser-based storage technology that allows web applications to retain structured information locally.",
          ),
          p(
            "Where implemented, it may support cached application data, offline functionality, content preferences and improved application performance.",
          ),
        ],
      },
      {
        heading: "3.4 Service Workers and Application Caching",
        blocks: [
          p(
            "Service workers are background browser technologies that support certain Progressive Web Application capabilities.",
          ),
          p("They may facilitate:"),
          list([
            "Faster application loading.",
            "Offline access to supported features.",
            "Cached images and multimedia resources.",
            "Application updates.",
            "Background synchronisation.",
            "Push notifications.",
            "Improved performance under limited network connectivity.",
          ]),
        ],
      },
      {
        heading: "3.5 Tracking Pixels and Web Beacons",
        blocks: [
          p(
            "Where implemented, tracking pixels and web beacons may help measure interactions with digital content, promotional campaigns, communications and platform features.",
          ),
          p("Their use will be subject to applicable privacy and consent requirements."),
        ],
      },
      {
        heading: "3.6 Device and Session Identifiers",
        blocks: [
          p(
            "Device and session identifiers may help maintain secure authentication, recognise active sessions, detect suspicious activity and protect the integrity of platform services.",
          ),
          p(
            "These identifiers will be processed in accordance with our [Privacy Policy](/privacy) and applicable data protection requirements.",
          ),
        ],
      },
    ],
    after: [
      p(
        "Throughout this Policy, references to cookies may also include these similar technologies where relevant.",
      ),
    ],
  },
  {
    heading: "Why We Use Cookies and Similar Technologies",
    blocks: [
      p(
        "Future Flip Multimedia may use cookies and similar technologies to support the operation, security and continuous development of our digital services.",
      ),
      p("Their purposes may include:"),
      list([
        "Maintaining secure user accounts and authentication sessions.",
        "Remembering user preferences and application settings.",
        "Improving website and application loading speeds.",
        "Supporting music and multimedia playback.",
        "Personalising entertainment and artist discovery experiences.",
        "Maintaining the integrity of free and paid voting systems.",
        "Facilitating secure payment and checkout processes.",
        "Supporting masterclass registrations and learning programmes.",
        "Remembering cookie consent preferences.",
        "Detecting suspicious activity and preventing fraud.",
        "Understanding audience engagement.",
        "Improving platform accessibility and usability.",
        "Supporting Progressive Web Application functionality.",
        "Measuring promotional campaign performance, where permitted.",
        "Identifying technical errors and improving service reliability.",
      ]),
      p(
        "Non-essential technologies will only be used in accordance with applicable consent and privacy requirements.",
      ),
    ],
  },
  {
    heading: "Categories of Cookies We Use",
    subsections: [
      {
        heading: "5.1 Strictly Necessary Cookies",
        blocks: [
          p(
            "Strictly necessary cookies and similar technologies support functions that are essential to providing services requested by users and maintaining the secure operation of the platform.",
          ),
          p("They may support:"),
          list([
            "User authentication and account access.",
            "Secure session management.",
            "Payment and checkout functionality.",
            "Essential voting verification.",
            "Fraud prevention and security controls.",
            "Form submission and navigation.",
            "Load balancing and infrastructure management.",
            "Cookie consent management.",
            "Protection against unauthorised access.",
          ]),
          p(
            "Without these technologies, certain requested services may not function correctly.",
          ),
          p(
            "Where legally permitted, strictly necessary technologies may operate without prior consent.",
          ),
          p(
            "These technologies are not classified as essential merely because they are useful to Future Flip Multimedia. Their classification depends on whether they are genuinely necessary to provide a requested service or fulfil another applicable legal exemption.",
          ),
        ],
      },
      {
        heading: "5.2 Functional and Preference Cookies",
        blocks: [
          p(
            "Functional cookies help provide enhanced features and a more consistent user experience.",
          ),
          p("They may remember:"),
          list([
            "Light or dark mode preferences.",
            "Language and regional settings.",
            "Accessibility preferences.",
            "Media playback preferences.",
            "Volume and playback settings.",
            "Display and interface configurations.",
            "Recently accessed sections.",
            "Personalised navigation preferences.",
            "Other user-selected application settings.",
          ]),
          p(
            "Certain preference technologies may be necessary to deliver a feature specifically requested by the user. Other functional technologies may require consent under applicable law.",
          ),
          p(
            "Disabling optional functional cookies may result in some preferences not being remembered between visits.",
          ),
        ],
      },
      {
        heading: "5.3 Performance and Analytics Cookies",
        blocks: [
          p(
            "Performance and analytics cookies help us understand how users interact with Future Flip Multimedia and identify opportunities to improve our services.",
          ),
          p("Where implemented, these technologies may collect information relating to:"),
          list([
            "Pages and application sections visited.",
            "Navigation patterns.",
            "Page loading and response times.",
            "Device and browser compatibility.",
            "Application errors.",
            "Feature usage.",
            "General audience engagement.",
            "Streaming and content interaction patterns.",
            "Competition page performance.",
            "Learning programme engagement.",
            "Technical performance across different devices.",
          ]),
          p(
            "Analytics information may be used to improve platform functionality, identify technical issues and develop more relevant entertainment and educational experiences.",
          ),
          p(
            "Where consent is legally required, analytics technologies will not be activated until the necessary consent has been obtained.",
          ),
        ],
      },
      {
        heading: "5.4 Personalisation and Content Discovery Cookies",
        blocks: [
          p(
            "Future Flip Multimedia may use personalisation technologies to help users discover relevant artists, music, multimedia content, competitions and learning opportunities.",
          ),
          p("These technologies may support:"),
          list([
            "Recommended artists and performers.",
            "Suggested music and multimedia content.",
            "Personalised entertainment feeds.",
            "Recently viewed or played content.",
            "Relevant masterclass recommendations.",
            "Preferred entertainment categories.",
            "Personalised event and competition suggestions.",
            "Content discovery based on previous interactions.",
          ]),
          p(
            "Personalisation may be based on information associated with your account, device or browsing activity.",
          ),
          p(
            "Optional tracking-based personalisation will be subject to applicable consent requirements.",
          ),
          p(
            "Rejecting personalisation cookies will not ordinarily prevent access to the platform's general entertainment and educational content.",
          ),
        ],
      },
      {
        heading: "5.5 Advertising and Marketing Cookies",
        blocks: [
          p(
            "Where implemented, advertising and marketing technologies may help Future Flip Multimedia and authorised partners measure promotional activities and deliver relevant commercial content.",
          ),
          p("These technologies may support:"),
          list([
            "Sponsored entertainment campaigns.",
            "Artist promotional initiatives.",
            "Rap Rampage promotional campaigns.",
            "Masterclass and programme advertising.",
            "Event marketing.",
            "Brand partnership campaigns.",
            "Advertising performance measurement.",
            "Relevant promotional recommendations.",
            "Advertising frequency management.",
          ]),
          p(
            "Certain advertising technologies may recognise interactions across different websites, applications or devices.",
          ),
          p(
            "Where required by applicable law, advertising and marketing technologies will only be activated following valid consent.",
          ),
          p(
            "Users may reject or withdraw consent for optional advertising technologies without losing access to unrelated core platform services.",
          ),
        ],
      },
      {
        heading: "5.6 Security and Fraud Prevention Technologies",
        blocks: [
          p(
            "Future Flip Multimedia may use security-related technologies to protect users, artists, contestants and the platform against malicious or fraudulent activity.",
          ),
          p("These technologies may assist with:"),
          list([
            "Detecting suspicious login attempts.",
            "Preventing unauthorised account access.",
            "Identifying automated voting activity.",
            "Detecting duplicate or manipulated votes.",
            "Protecting payment transactions.",
            "Preventing abuse of promotional offers.",
            "Enforcing legitimate voting restrictions.",
            "Identifying malicious traffic.",
            "Maintaining application and infrastructure security.",
          ]),
          p(
            "Security technologies will be classified according to their actual purpose and applicable legal requirements.",
          ),
          p(
            "Only technologies that satisfy the relevant legal conditions for essential use will operate without consent.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Cookies Used for Voting and Competition Integrity",
    blocks: [
      p(
        "Future Flip Multimedia provides audience participation opportunities through Rap Rampage and other entertainment competitions, including free and paid voting.",
      ),
      p(
        "Cookies and similar technologies may be used to support legitimate voting administration and protect competition integrity.",
      ),
      p("These technologies may assist with:"),
      list([
        "Maintaining authenticated voting sessions.",
        "Verifying voter eligibility.",
        "Remembering temporary voting selections.",
        "Preventing accidental duplicate submissions.",
        "Enforcing published voting limits.",
        "Detecting prohibited automated voting.",
        "Supporting payment verification for paid votes.",
        "Maintaining secure transaction sessions.",
        "Identifying suspicious voting patterns.",
        "Protecting official voting records.",
      ]),
      p(
        "Cookies and locally stored information do not, by themselves, constitute the official record of a successfully submitted vote.",
      ),
      p(
        "Official voting records are maintained through the relevant platform systems and are subject to applicable verification procedures.",
      ),
      p(
        "Clearing cookies, changing browsers, reinstalling the application or using another device does not create an entitlement to additional votes beyond the published voting allowances.",
      ),
      p(
        "Users must not deliberately manipulate cookies, device identifiers or similar technologies to circumvent voting restrictions or interfere with competition integrity.",
      ),
      p(
        "Further information is available in our [Voting Rules and Regulations](/vote/rules).",
      ),
    ],
  },
  {
    heading: "Cookies Used for Payments and Checkout",
    blocks: [
      p(
        "When you purchase votes, register for a masterclass, enrol in a learning programme or access another paid service, cookies and similar technologies may support the secure completion of your transaction.",
      ),
      p("These technologies may assist with:"),
      list([
        "Maintaining active checkout sessions.",
        "Remembering selected products or services.",
        "Preserving temporary order information.",
        "Supporting payment authentication.",
        "Preventing duplicate transaction submissions.",
        "Facilitating authorised payment redirects.",
        "Protecting against fraudulent transactions.",
        "Maintaining transaction continuity.",
        "Supporting payment confirmation processes.",
      ]),
      p(
        "Third-party payment providers may also use their own cookies and security technologies during payment processing.",
      ),
      p(
        "Future Flip Multimedia does not use ordinary preference or marketing cookies to store banking passwords, mobile money PINs, card security codes or one-time authentication codes.",
      ),
      p(
        "Clearing cookies or application storage during an active payment process may interrupt the checkout experience.",
      ),
      p(
        "However, clearing browser data does not automatically cancel, reverse or refund a successfully completed payment.",
      ),
      p(
        "Further information concerning financial transactions is available in our [Payment Terms and Refund Policy](/payment-terms).",
      ),
    ],
  },
  {
    heading: "Cookies Used for Streaming and Multimedia Services",
    blocks: [
      p(
        "As a digital entertainment platform, Future Flip Multimedia may use cookies and similar technologies to improve music, video and multimedia experiences.",
      ),
      p("These technologies may support:"),
      list([
        "Media playback functionality.",
        "Remembering playback preferences.",
        "Audio volume settings.",
        "Video quality preferences.",
        "Playback position and progress.",
        "Recently accessed content.",
        "Playlist and queue functionality.",
        "Content discovery.",
        "Streaming performance optimisation.",
        "Media caching, where permitted.",
        "Technical error detection.",
      ]),
      p(
        "Certain multimedia features may depend on external streaming providers, embedded media players or content delivery services.",
      ),
      p(
        "Where optional tracking or personalisation technologies are involved, applicable consent requirements will be observed.",
      ),
      p(
        "The availability of streaming functionality may also depend on licensing restrictions, browser compatibility, internet connectivity and third-party service requirements.",
      ),
    ],
  },
  {
    heading: "Cookies Used for Skill Development and Masterclasses",
    blocks: [
      p(
        "Future Flip Multimedia may use cookies and similar technologies to support educational programmes, creative development initiatives, workshops and masterclasses.",
      ),
      p("These technologies may assist with:"),
      list([
        "Maintaining authenticated learning sessions.",
        "Remembering course navigation preferences.",
        "Preserving temporary learning progress.",
        "Supporting video lesson playback.",
        "Remembering accessibility settings.",
        "Facilitating programme registration.",
        "Supporting secure educational content access.",
        "Improving learning platform performance.",
        "Providing relevant learning recommendations, where permitted.",
      ]),
      p(
        "Official enrolment, payment, completion and certification records are maintained separately from temporary browser storage where required for the relevant service.",
      ),
      p(
        "Clearing cookies or application data may remove locally stored preferences or unsynchronised progress but does not ordinarily cancel a confirmed enrolment or remove official learning records.",
      ),
    ],
  },
  {
    heading: "Progressive Web Application Storage and Offline Functionality",
    blocks: [
      p(
        "Future Flip Multimedia is designed to provide an application-like experience through supported web browsers and compatible devices.",
      ),
      p(
        "Where implemented, our Progressive Web Application may retain certain information and resources locally to improve performance and support selected offline features.",
      ),
      p("Locally stored resources may include:"),
      list([
        "Application interface assets.",
        "Images and artwork.",
        "Navigation resources.",
        "Previously accessed public content.",
        "Application configuration settings.",
        "User-selected preferences.",
        "Supported offline learning resources.",
        "Temporary synchronisation information.",
      ]),
      p(
        "Local caching may allow certain parts of the platform to remain accessible during limited or unavailable internet connectivity.",
      ),
      p(
        "However, activities requiring real-time verification, including payments, official voting submissions and live competition results, may require an active internet connection.",
      ),
      p(
        "Information displayed from an offline cache may not reflect the latest available information.",
      ),
      p(
        "Future Flip Multimedia will apply appropriate safeguards to locally stored information, particularly where devices may be shared or accessed by multiple individuals.",
      ),
      p(
        "Users may manage locally stored application data through their browser, operating system or supported application settings.",
      ),
    ],
  },
  {
    heading: "First-Party and Third-Party Cookies",
    subsections: [
      {
        heading: "11.1 First-Party Cookies",
        blocks: [
          p(
            "First-party cookies are placed or managed through the Future Flip Multimedia platform.",
          ),
          p(
            "They may support account functionality, application preferences, security, voting administration, payment processes and other platform-related services.",
          ),
        ],
      },
      {
        heading: "11.2 Third-Party Cookies",
        blocks: [
          p(
            "Third-party cookies are placed or managed by external service providers whose technologies, content or services are integrated into our platform.",
          ),
          p("These providers may support:"),
          list([
            "Music and video streaming.",
            "Payment processing.",
            "Account authentication.",
            "Content delivery.",
            "Analytics and performance monitoring.",
            "Advertising and promotional campaigns.",
            "Social media integrations.",
            "Educational content delivery.",
            "Security and fraud prevention.",
          ]),
          p(
            "Third-party providers may process information under their own privacy policies and service terms.",
          ),
          p(
            "Future Flip Multimedia will apply applicable consent requirements to third-party technologies that it enables through its platform.",
          ),
          p(
            "The use of an external provider does not remove our responsibilities concerning technologies deployed through our services.",
          ),
        ],
      },
    ],
  },
  {
    heading: "External Streaming Platforms and Embedded Content",
    blocks: [
      p(
        "Future Flip Multimedia may integrate, embed or provide links to external music, video and entertainment platforms.",
      ),
      p("These may include, where available:"),
      list([
        "YouTube and YouTube Music.",
        "Audiomack.",
        "Spotify.",
        "Apple Music.",
        "SoundCloud.",
        "Other authorised streaming and multimedia platforms.",
      ]),
      p(
        "Embedded content may communicate with external providers when loaded, activated or played.",
      ),
      p(
        "Depending on the provider and integration method, these interactions may involve cookies, device information, playback activity or other technical identifiers.",
      ),
      p(
        "Where required, Future Flip Multimedia will obtain appropriate consent before activating embedded content that uses non-essential tracking technologies.",
      ),
      p(
        "Certain external media may remain unavailable until the relevant permissions have been provided or the user chooses to access the content directly through the external provider.",
      ),
      p(
        "We encourage users to review the privacy and cookie policies of external streaming services.",
      ),
      p(
        "The presence of an external platform's logo, embedded player or link does not necessarily indicate a formal commercial partnership with Future Flip Multimedia.",
      ),
    ],
  },
  {
    heading: "Social Media Integrations",
    blocks: [
      p(
        "Our platform may include social media sharing features, embedded posts, promotional content and links to external social networking services.",
      ),
      p("These integrations may involve platforms such as:"),
      list([
        "Instagram.",
        "Facebook.",
        "TikTok.",
        "X.",
        "WhatsApp.",
        "Other social and community platforms.",
      ]),
      p(
        "Depending on how these integrations are implemented, external providers may receive information when their content or interactive features are loaded or used.",
      ),
      p(
        "Where applicable, non-essential social media tracking technologies will be subject to consent requirements.",
      ),
      p(
        "Simply providing a link to an external social media page does not necessarily mean that the external provider places cookies on Future Flip Multimedia.",
      ),
      p(
        "Users who navigate to external social media services will be subject to the relevant provider's privacy and cookie policies.",
      ),
    ],
  },
  {
    heading: "Session and Persistent Cookies",
    blocks: [
      p(
        "Cookies and similar technologies may remain on your device for different periods depending on their purpose.",
      ),
    ],
    subsections: [
      {
        heading: "14.1 Session Cookies",
        blocks: [
          p(
            "Session cookies are generally intended to operate during an active browsing session and may expire when the session ends.",
          ),
          p(
            "They may support temporary authentication, navigation, voting selections and checkout functionality.",
          ),
          p(
            "Certain browser session restoration features may retain session information for longer periods.",
          ),
        ],
      },
      {
        heading: "14.2 Persistent Cookies",
        blocks: [
          p(
            "Persistent cookies remain on your device for a specified period or until they are manually removed.",
          ),
          p(
            "They may support remembered preferences, consent records, recognised sessions and other functions requiring continuity between visits.",
          ),
        ],
      },
      {
        heading: "14.3 Other Persistent Application Storage",
        blocks: [
          p(
            "Technologies such as local storage, IndexedDB and application caches may retain information until it is removed, replaced or cleared through applicable storage management procedures.",
          ),
          p(
            "Future Flip Multimedia will seek to ensure that retention periods are appropriate and proportionate to the purposes for which the information is stored.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Cookie Inventory and Retention Information",
    blocks: [
      p(
        "Future Flip Multimedia will maintain information concerning the cookies and similar technologies actually deployed through its platform.",
      ),
      p(
        "Where applicable, the cookie inventory or consent management interface will identify:",
      ),
      list([
        "The name of the cookie or storage technology.",
        "The provider responsible for the technology.",
        "Its purpose.",
        "Its applicable category.",
        "Whether it is a first-party or third-party technology.",
        "Its retention period or expiry conditions.",
        "Whether consent is required.",
        "Relevant information concerning third-party processing.",
      ]),
      p(
        "The technologies used may change as the platform develops, introduces new features or updates its service providers.",
      ),
      p(
        "Cookie information will be reviewed periodically to ensure that it accurately reflects the technologies operating through the platform.",
      ),
    ],
  },
  {
    heading: "Cookie Consent and Your Choices",
    blocks: [
      p(
        "Future Flip Multimedia respects your ability to make informed choices regarding non-essential cookies and similar technologies.",
      ),
      p(
        "Where required by applicable law, users will be presented with a cookie consent interface that allows them to manage their preferences.",
      ),
      p("Available choices may include:"),
      p("**Accept All Cookies**"),
      p(
        "Allows the use of essential cookies and the optional cookie categories presented within the consent interface.",
      ),
      p("**Reject Non-Essential Cookies**"),
      p(
        "Allows only technologies that are necessary or otherwise lawfully exempt from consent requirements.",
      ),
      p("**Customise Preferences**"),
      p(
        "Allows users to select which optional cookie categories they wish to permit.",
      ),
      p(
        "Consent choices will be presented clearly and without misleading design practices.",
      ),
      p("Where consent is required:"),
      list([
        "Optional technologies will not be activated before valid consent is obtained.",
        "Optional cookie categories will not be pre-selected.",
        "Silence, inactivity or continued browsing will not constitute consent.",
        "Rejecting optional cookies will be as straightforward as accepting them.",
        "Consent will be specific to the purposes presented.",
        "Users will be able to withdraw consent as easily as they provided it.",
      ]),
      p(
        "Strictly necessary technologies may remain active where permitted by applicable law.",
      ),
    ],
  },
  {
    heading: "Managing and Updating Cookie Preferences",
    blocks: [
      p(
        "Users may manage or update their cookie preferences through the Cookie Settings feature available on the platform.",
      ),
      p("This feature may be accessible through:"),
      list([
        "The website footer.",
        "Application settings.",
        "Privacy preferences.",
        "The cookie consent interface.",
        "Other clearly identified platform controls.",
      ]),
      p("Users may change their preferences at any time."),
      p(
        "Withdrawing consent will prevent further consent-dependent processing for the relevant purposes.",
      ),
      p(
        "Where technically possible and appropriate, associated non-essential cookies and locally stored identifiers under our control will be removed or disabled.",
      ),
      p(
        "Withdrawing consent does not affect the lawfulness of processing carried out before consent was withdrawn.",
      ),
      p(
        "Some cookies placed directly by independent third-party services may also need to be managed through browser settings or the relevant provider's privacy controls.",
      ),
    ],
  },
  {
    heading: "Managing Cookies Through Your Browser",
    blocks: [
      p(
        "Most modern web browsers provide controls that allow users to manage cookies and other locally stored information.",
      ),
      p("Depending on your browser, you may be able to:"),
      list([
        "View stored cookies.",
        "Delete individual cookies.",
        "Clear all browsing data.",
        "Block third-party cookies.",
        "Restrict cookies from specific websites.",
        "Manage website storage.",
        "Clear cached files and images.",
        "Reset website permissions.",
        "Enable additional privacy protections.",
      ]),
      p(
        "Cookie management options are generally available through the privacy, security or website settings of your browser.",
      ),
      p(
        "Users should refer to their browser provider's official documentation for instructions specific to their device and browser version.",
      ),
      p(
        "Blocking all cookies may affect essential features, including account authentication, voting, payments and access to purchased services.",
      ),
      p(
        "Browser-level controls do not replace the consent choices that Future Flip Multimedia is required to provide under applicable law.",
      ),
    ],
  },
  {
    heading: "Managing Cookies in the Installed Web Application",
    blocks: [
      p(
        "Users who install Future Flip Multimedia as a Progressive Web Application may manage certain storage and privacy settings through their browser, operating system or application environment.",
      ),
      p("Depending on the device and installation method, available controls may include:"),
      list([
        "Clearing application storage.",
        "Removing cached content.",
        "Resetting website permissions.",
        "Disabling notifications.",
        "Managing background activity.",
        "Removing the installed application.",
        "Clearing associated browser data.",
      ]),
      p(
        "Uninstalling a Progressive Web Application may not automatically remove all associated website cookies or locally stored information.",
      ),
      p(
        "Users may need to clear the relevant website data separately through their browser or device settings.",
      ),
      p(
        "Removing the installed application does not automatically delete a Future Flip Multimedia account, cancel a subscription, reverse a payment or remove official competition records.",
      ),
      p(
        "Account deletion and related privacy requests are addressed separately in our [Privacy Policy](/privacy).",
      ),
    ],
  },
  {
    heading: "Push Notifications and Device Permissions",
    blocks: [
      p(
        "Future Flip Multimedia may offer optional push notifications to provide relevant updates concerning:",
      ),
      list([
        "Rap Rampage competitions.",
        "Voting periods and competition announcements.",
        "Artist releases.",
        "Entertainment events.",
        "New multimedia content.",
        "Masterclass schedules.",
        "Learning programme updates.",
        "Account and security notifications.",
        "Promotional activities, where permitted.",
      ]),
      p(
        "Push notifications may involve device-specific subscription identifiers and browser permissions.",
      ),
      p("Notification permissions are separate from general cookie consent."),
      p(
        "Where required, users will be asked to provide the appropriate permission before notifications are enabled.",
      ),
      p(
        "Users may disable notifications through their device, browser or application settings.",
      ),
      p(
        "Permission to receive notifications does not automatically constitute consent to unrelated marketing, analytics or tracking activities.",
      ),
    ],
  },
  {
    heading: "What Happens When You Disable Cookies?",
    blocks: [
      p(
        "The effect of disabling cookies depends on the categories of technologies affected.",
      ),
      p("Rejecting optional cookies may result in:"),
      list([
        "Less personalised content recommendations.",
        "Reduced preference retention.",
        "Less relevant promotional content.",
        "Limited optional analytics functionality.",
        "Certain embedded third-party media requiring manual activation.",
      ]),
      p(
        "Rejecting optional cookies should not ordinarily prevent users from accessing unrelated core platform services.",
      ),
      p("Blocking strictly necessary cookies through browser settings may affect:"),
      list([
        "Account login and authentication.",
        "Secure session management.",
        "Voting functionality.",
        "Payment and checkout processes.",
        "Access to restricted or purchased content.",
        "Certain application security features.",
      ]),
      p(
        "Future Flip Multimedia will not deliberately restrict unrelated essential services merely because a user refuses consent to optional tracking technologies.",
      ),
    ],
  },
  {
    heading: "Cookie Consent Records",
    blocks: [
      p(
        "Where required, Future Flip Multimedia may retain information necessary to demonstrate and respect a user's cookie consent preferences.",
      ),
      p("Consent records may include:"),
      list([
        "The selected cookie categories.",
        "The date and time of the consent decision.",
        "The applicable consent policy version.",
        "A relevant browser or consent identifier.",
        "Changes made to consent preferences.",
        "Records of consent withdrawal.",
      ]),
      p(
        "These records may be used to maintain user preferences and demonstrate compliance with applicable privacy requirements.",
      ),
      p(
        "Consent management technologies will not be used for unrelated advertising or behavioural tracking without an appropriate legal basis and any required consent.",
      ),
      p("Users may be asked to review their cookie preferences again where:"),
      list([
        "The previous consent record has expired.",
        "Cookies or application storage have been cleared.",
        "New processing purposes have been introduced.",
        "Material changes have been made to third-party integrations.",
        "Renewed consent is otherwise required by applicable law.",
      ]),
    ],
  },
  {
    heading: "Cookies and Children's Privacy",
    blocks: [
      p(
        "Future Flip Multimedia recognises the importance of protecting children and young users within digital entertainment and educational environments.",
      ),
      p(
        "Where services are accessed by children or young users, cookie-based processing will be subject to applicable age-related privacy and consent requirements.",
      ),
      p(
        "Where legally required, parental or legal guardian authorisation will be obtained before relevant non-essential tracking technologies are activated.",
      ),
      p(
        "Future Flip Multimedia will not knowingly use children's personal information for advertising or profiling in circumstances prohibited by applicable law.",
      ),
      p(
        "Age-related safeguards will be considered when implementing personalised content, promotional technologies and audience engagement features.",
      ),
      p(
        "Parents and legal guardians may contact us with concerns regarding the use of cookies or similar technologies in connection with a child's account or platform activity.",
      ),
    ],
  },
  {
    heading: "International Data Processing",
    blocks: [
      p(
        "Certain cookies and similar technologies may involve service providers operating in different countries.",
      ),
      p(
        "Information associated with these technologies may therefore be processed or stored outside your country of residence.",
      ),
      p(
        "Where international transfers of personal information occur, Future Flip Multimedia will apply safeguards required by applicable data protection laws.",
      ),
      p(
        "Further information concerning international data transfers, service providers and personal information processing is available in our [Privacy Policy](/privacy).",
      ),
    ],
  },
  {
    heading: "Data Security and Protection",
    blocks: [
      p(
        "Future Flip Multimedia is committed to applying appropriate technical and organisational safeguards to information processed through cookies and similar technologies.",
      ),
      p("Where relevant, these safeguards may include:"),
      list([
        "Secure communication protocols.",
        "Appropriate cookie security attributes.",
        "Session expiration controls.",
        "Protection against unauthorised session access.",
        "Restricted access to sensitive information.",
        "Secure authentication mechanisms.",
        "Appropriate application storage practices.",
        "Fraud prevention and monitoring measures.",
        "Periodic review of third-party integrations.",
      ]),
      p(
        "The security measures applied will depend on the nature, purpose and sensitivity of the information involved.",
      ),
      p(
        "Users accessing the platform through shared or public devices are encouraged to sign out after use and clear locally stored information where appropriate.",
      ),
      p(
        "No electronic storage or transmission method can be guaranteed to be completely secure.",
      ),
    ],
  },
  {
    heading: "Your Privacy and Data Protection Rights",
    blocks: [
      p(
        "Depending on applicable data protection laws, you may have rights concerning personal information collected through cookies and similar technologies.",
      ),
      p("These may include the right to:"),
      list([
        "Access relevant personal information.",
        "Request correction of inaccurate information.",
        "Request deletion of eligible personal information.",
        "Withdraw consent.",
        "Object to certain processing activities.",
        "Restrict certain uses of personal information.",
        "Object to direct marketing and associated profiling.",
        "Obtain further information about relevant processing activities.",
        "Lodge a complaint with a competent data protection authority.",
      ]),
      p("These rights may be subject to applicable legal conditions and exceptions."),
      p(
        "Further information concerning the exercise of your privacy rights is available in our [Privacy Policy](/privacy).",
      ),
    ],
  },
  {
    heading: "Changes to This Cookie Policy",
    blocks: [
      p("Future Flip Multimedia may update this Cookie Policy to reflect changes in:"),
      list([
        "Website and application functionality.",
        "Cookie and storage technologies.",
        "Streaming integrations.",
        "Payment service providers.",
        "Voting and competition systems.",
        "Educational services.",
        "Analytics and advertising arrangements.",
        "Privacy and security practices.",
        "Applicable laws and regulatory requirements.",
      ]),
      p(
        "Updated versions will be published through our platform with a revised last updated date.",
      ),
      p(
        "Where changes introduce new consent-dependent purposes or materially alter existing processing arrangements, renewed consent will be obtained where required.",
      ),
      p(
        "Users are encouraged to review this Cookie Policy periodically and manage their preferences through the available Cookie Settings feature.",
      ),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      p(
        "If you have questions, concerns or requests regarding this Cookie Policy, our use of tracking technologies or your privacy preferences, please contact us through our official communication channels.",
      ),
      p("**Future Flip Multimedia**"),
      p(
        "**Website:** [https://www.futureflipmultimedia.com](https://www.futureflipmultimedia.com)",
      ),
      p(
        "**Privacy and Data Protection Enquiries:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**General Support:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**Registered Business Address:** Blackhall Road, Freetown, Sierra Leone",
      ),
      p("**Data Protection Officer or Representative:** To be announced"),
      p(
        "At Future Flip Multimedia, we believe that exceptional digital entertainment and respect for individual privacy should go hand in hand. We remain committed to using technology responsibly, transparently and in ways that enhance the experiences of our audiences, artists, creators and learners.",
      ),
      p("© Future Flip Multimedia. All rights reserved."),
    ],
  },
];
