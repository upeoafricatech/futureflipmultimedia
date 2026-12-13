import type { PolicyBlock, PolicySection } from "@/components/public/policy-document";

export const privacyUpdated = "12 December 2026";

const p = (text: string): PolicyBlock => ({ kind: "p", text });
const list = (items: string[]): PolicyBlock => ({ kind: "list", items });

export const privacySections: PolicySection[] = [
  {
    heading: "Introduction",
    blocks: [
      p(
        "At Future Flip Multimedia, we believe that creativity, entertainment and digital innovation should thrive in an environment built on trust, transparency and respect for individual privacy.",
      ),
      p(
        "We are committed to protecting the personal information of our users, artists, creators, contestants, learners, partners and everyone who interacts with our platform.",
      ),
      p(
        "This Privacy Policy explains how Future Flip Multimedia collects, uses, processes, stores, shares and protects personal information when you access or use [futureflipmultimedia.com](https://www.futureflipmultimedia.com), our Progressive Web Application (PWA), and any associated digital services, entertainment programmes, competitions, educational initiatives or interactive experiences.",
      ),
      p(
        "We encourage you to read this Privacy Policy carefully to understand how your information is handled and the choices available to you.",
      ),
    ],
  },
  {
    heading: "About Us",
    blocks: [
      p(
        "Future Flip Multimedia is a digital entertainment, creative development and multimedia platform dedicated to connecting artists, creators, audiences and communities through music, entertainment, technology and education.",
      ),
      p("Our platform provides access to services and experiences that may include:"),
      list([
        "Music and multimedia streaming.",
        "Artist discovery and promotion.",
        "Rap Rampage and other entertainment competitions.",
        "Free and paid audience voting.",
        "Digital entertainment and exclusive content.",
        "Skill development and creative learning programmes.",
        "Masterclasses, workshops and educational resources.",
        "Community engagement and interactive experiences.",
        "Entertainment events and promotional campaigns.",
      ]),
      p(
        "Throughout this Privacy Policy, references to \"Future Flip Multimedia\", \"we\", \"us\" or \"our\" refer to the entity responsible for operating the platform and processing your personal information.",
      ),
    ],
  },
  {
    heading: "Scope of This Privacy Policy",
    blocks: [
      p("This Privacy Policy applies to individuals who:"),
      list([
        "Visit or browse our website or web application.",
        "Register or maintain a user account.",
        "Participate in entertainment competitions or voting activities.",
        "Stream, view or interact with multimedia content.",
        "Register as artists, creators or contestants.",
        "Enrol in learning programmes or masterclasses.",
        "Purchase digital products or services.",
        "Communicate with our support team.",
        "Participate in our events, campaigns or promotional activities.",
        "Otherwise interact with our digital services.",
      ]),
      p(
        "This Privacy Policy does not govern independent third-party platforms or services that may be accessible through our platform.",
      ),
    ],
  },
  {
    heading: "Information We Collect",
    blocks: [
      p(
        "The information we collect depends on how you interact with our platform and the services you choose to use.",
      ),
    ],
    subsections: [
      {
        heading: "4.1 Personal and Account Information",
        blocks: [
          p(
            "When you register an account, complete a form or interact with certain services, we may collect:",
          ),
          list([
            "Full name.",
            "Username or display name.",
            "Email address.",
            "Telephone number.",
            "Date of birth or age-related information, where necessary.",
            "Country or region of residence.",
            "Profile photograph or avatar.",
            "Account preferences.",
            "Authentication and account verification information.",
            "Communication preferences.",
          ]),
          p(
            "Certain information may be required to create an account, verify eligibility or access specific services. Failure to provide required information may limit your ability to use those services.",
          ),
        ],
      },
      {
        heading: "4.2 Artist, Creator and Contestant Information",
        blocks: [
          p(
            "If you participate as an artist, creator, performer or contestant, we may collect additional information relevant to your participation, including:",
          ),
          list([
            "Stage name or professional identity.",
            "Artist biography and creative background.",
            "Profile photographs and promotional materials.",
            "Music, audio recordings and video submissions.",
            "Social media and streaming platform links.",
            "Competition applications and registration details.",
            "Performance information and competition results.",
            "Eligibility and identity verification information.",
            "Professional contact information.",
            "Other information reasonably necessary to administer your participation.",
          ]),
          p(
            "Information submitted for public artist profiles, competition showcases or promotional purposes may be made publicly available in accordance with the relevant participation terms and permissions.",
          ),
        ],
      },
      {
        heading: "4.3 Voting and Competition Information",
        blocks: [
          p(
            "When you participate in voting activities, including Rap Rampage and other competitions, we may collect and maintain information such as:",
          ),
          list([
            "The artist or contestant you vote for.",
            "The number and type of votes submitted.",
            "Whether votes are free or paid.",
            "Voting dates and timestamps.",
            "Associated account or verification information.",
            "Payment and transaction references for paid votes.",
            "Device, browser and network information.",
            "Voting eligibility and verification records.",
            "Information relating to suspicious or potentially fraudulent voting activity.",
          ]),
          p(
            "This information helps us administer voting activities, maintain accurate records, investigate irregularities and protect the integrity of our competitions.",
          ),
        ],
      },
      {
        heading: "4.4 Payment and Transaction Information",
        blocks: [
          p(
            "When you purchase votes, enrol in paid learning programmes, register for masterclasses or access other paid services, we may collect information relating to your transaction, including:",
          ),
          list([
            "Payer's name and contact information.",
            "Billing information, where required.",
            "Payment method.",
            "Transaction amount and currency.",
            "Transaction reference number.",
            "Payment confirmation and status.",
            "Purchase history.",
            "Refund or payment dispute information.",
            "Mobile money transaction details, where applicable.",
          ]),
          p(
            "Payment information is handled in accordance with the payment arrangements applicable to the selected service.",
          ),
        ],
      },
      {
        heading: "4.5 Learning and Educational Information",
        blocks: [
          p(
            "When you participate in skill development programmes, masterclasses, workshops or other educational experiences, we may collect:",
          ),
          list([
            "Course enrolment information.",
            "Learning preferences.",
            "Attendance and participation records.",
            "Course progress and completion information.",
            "Submitted assignments or creative work.",
            "Assessment results, where applicable.",
            "Certificates and achievement records.",
            "Feedback and programme evaluations.",
            "Communications relating to your learning experience.",
          ]),
          p(
            "We use this information to administer educational services, support learners and improve the quality of our programmes.",
          ),
        ],
      },
      {
        heading: "4.6 Streaming and Content Interaction Information",
        blocks: [
          p(
            "When you interact with music, videos or other multimedia content, we may collect information about your activity, including:",
          ),
          list([
            "Content viewed or streamed.",
            "Listening and viewing history.",
            "Search activity.",
            "Favourite or saved content.",
            "Followed artists and creators.",
            "Content preferences.",
            "Playback activity.",
            "Likes, reactions and other interactions.",
            "Engagement with recommendations and promotional content.",
          ]),
          p(
            "This information may be used to improve content discovery, personalise your experience and understand how audiences engage with the platform.",
          ),
        ],
      },
      {
        heading: "4.7 Device and Technical Information",
        blocks: [
          p(
            "When you access our platform, certain technical information may be collected automatically, including:",
          ),
          list([
            "Internet Protocol (IP) address.",
            "Browser type and version.",
            "Device type and operating system.",
            "Device and session identifiers.",
            "Approximate geographical location derived from network information.",
            "Access dates and times.",
            "Referring websites.",
            "Pages visited and navigation activity.",
            "Application performance information.",
            "Error reports and diagnostic information.",
            "Network and connectivity information.",
          ]),
          p(
            "This information supports platform functionality, security, performance optimisation and fraud prevention.",
          ),
        ],
      },
      {
        heading: "4.8 Communications and Support Information",
        blocks: [
          p(
            "When you contact us, we may retain information relating to your communication, including enquiries, feedback, complaints, support requests and correspondence.",
          ),
          p(
            "We use this information to respond to your requests, resolve issues and improve our services.",
          ),
        ],
      },
    ],
  },
  {
    heading: "How We Collect Information",
    blocks: [
      p("We may obtain personal information through:"),
      list([
        "Information you provide directly when registering, completing forms or using our services.",
        "Your interactions with the website and web application.",
        "Cookies, local storage and similar technologies.",
        "Artist applications and competition submissions.",
        "Voting and payment activities.",
        "Learning programme registrations.",
        "Communications with our representatives.",
        "Authorised third-party authentication services.",
        "Payment service providers and transaction verification systems.",
        "Event registrations and promotional activities.",
        "Publicly available or authorised professional sources, where appropriate.",
      ]),
      p(
        "Where information is obtained from third parties, we process it in accordance with applicable privacy requirements.",
      ),
    ],
  },
  {
    heading: "How We Use Your Information",
    blocks: [
      p(
        "Future Flip Multimedia processes personal information for legitimate, specified and relevant purposes connected to the operation and development of our platform.",
      ),
      p("These purposes may include:"),
    ],
    subsections: [
      {
        heading: "6.1 Providing and Managing Our Services",
        blocks: [
          list([
            "Creating and managing user accounts.",
            "Authenticating users and verifying identities.",
            "Providing access to entertainment and educational content.",
            "Facilitating music and multimedia streaming.",
            "Managing artist and creator profiles.",
            "Administering competitions, events and programmes.",
            "Delivering purchased products and services.",
            "Maintaining user preferences and account settings.",
          ]),
        ],
      },
      {
        heading: "6.2 Administering Voting and Competitions",
        blocks: [
          list([
            "Recording and validating free and paid votes.",
            "Verifying voting eligibility.",
            "Calculating competition results.",
            "Monitoring voting patterns.",
            "Preventing duplicate, manipulated or fraudulent votes.",
            "Investigating competition-related disputes.",
            "Maintaining appropriate competition audit records.",
            "Protecting the fairness and credibility of our competitions.",
          ]),
        ],
      },
      {
        heading: "6.3 Processing Payments",
        blocks: [
          list([
            "Facilitating authorised transactions.",
            "Confirming successful payments.",
            "Providing payment confirmations and receipts.",
            "Reconciling transaction records.",
            "Investigating failed or disputed payments.",
            "Processing eligible refunds.",
            "Meeting financial, accounting and regulatory obligations.",
          ]),
        ],
      },
      {
        heading: "6.4 Improving Your Experience",
        blocks: [
          list([
            "Personalising content recommendations.",
            "Improving artist and music discovery.",
            "Understanding audience preferences.",
            "Optimising platform functionality and performance.",
            "Developing new features and services.",
            "Evaluating user satisfaction.",
            "Improving accessibility and usability.",
          ]),
        ],
      },
      {
        heading: "6.5 Communication and Engagement",
        blocks: [
          list([
            "Sending important account and service notifications.",
            "Providing competition and voting updates.",
            "Communicating learning programme information.",
            "Responding to enquiries and support requests.",
            "Sending security alerts and transaction confirmations.",
            "Providing entertainment news, announcements and promotional communications, subject to applicable permissions.",
          ]),
        ],
      },
      {
        heading: "6.6 Security and Legal Compliance",
        blocks: [
          list([
            "Protecting users, artists and the platform.",
            "Detecting unauthorised access and suspicious activity.",
            "Preventing fraud, abuse and manipulation.",
            "Enforcing our Terms and Conditions and competition rules.",
            "Investigating violations and security incidents.",
            "Establishing, exercising or defending legal claims.",
            "Complying with applicable laws and regulatory obligations.",
          ]),
        ],
      },
    ],
  },
  {
    heading: "Legal Basis for Processing Personal Information",
    blocks: [
      p(
        "Where required under applicable data protection laws, we process personal information on one or more of the following grounds:",
      ),
      p(
        "**Contractual necessity:** Where processing is required to provide a service you have requested, administer your account or fulfil our contractual obligations.",
      ),
      p(
        "**Consent:** Where you have provided permission for a specific activity, such as optional marketing communications or certain non-essential tracking technologies.",
      ),
      p(
        "**Legitimate interests:** Where processing supports reasonable operational interests, including platform security, fraud prevention, competition integrity and service improvement, provided these interests do not override your applicable privacy rights.",
      ),
      p(
        "**Legal obligations:** Where processing is necessary to comply with applicable laws, financial requirements, regulatory obligations or lawful requests from competent authorities.",
      ),
      p(
        "**Protection of vital interests:** Where processing is necessary to protect the safety or essential interests of an individual.",
      ),
      p(
        "Where processing relies on consent, you may withdraw that consent at any time. Withdrawal does not affect the lawfulness of processing carried out before consent was withdrawn.",
      ),
    ],
  },
  {
    heading: "Voting Privacy and Competition Integrity",
    blocks: [
      p(
        "Future Flip Multimedia recognises the importance of maintaining a fair, credible and transparent voting environment.",
      ),
      p(
        "Our platform may offer both free voting and paid voting opportunities, depending on the competition, campaign or voting category.",
      ),
      p("Information associated with voting may be processed to:"),
      list([
        "Verify the authenticity of votes.",
        "Enforce applicable voting limits and eligibility requirements.",
        "Confirm payments associated with paid votes.",
        "Identify automated or coordinated voting manipulation.",
        "Investigate irregular voting patterns.",
        "Resolve voting-related complaints.",
        "Maintain reliable competition records.",
      ]),
      p(
        "Individual voter identities, contact details and payment information will not ordinarily be displayed publicly as part of competition results.",
      ),
      p(
        "Publicly displayed competition information may include artist rankings, vote totals, percentages, competition standings and other aggregated results.",
      ),
      p(
        "Access to identifiable voting records will be limited to authorised persons and service providers who require such information for legitimate operational, security, financial or legal purposes.",
      ),
      p(
        "Further information concerning voting eligibility, vote validity, competition administration and voting disputes is provided in our [Voting Rules and Regulations](/vote/rules).",
      ),
    ],
  },
  {
    heading: "Payment Privacy and Financial Information",
    blocks: [
      p(
        "Future Flip Multimedia may facilitate payments for services including paid voting, masterclasses, skill development programmes, digital content and other entertainment-related offerings.",
      ),
      p(
        "Payments may be processed through third-party payment gateways, financial institutions, mobile money operators or other authorised payment service providers.",
      ),
      p(
        "Depending on the payment method selected, these providers may collect and process financial information directly under their respective privacy policies and service terms.",
      ),
      p(
        "You should never disclose your banking password, mobile money PIN, card security code or one-time authentication code to Future Flip Multimedia representatives or through unauthorised communication channels.",
      ),
      p(
        "Transaction records may be retained for payment verification, customer support, fraud prevention, accounting, dispute resolution and legal compliance.",
      ),
      p(
        "Further information regarding payment obligations, cancellations, refunds and transaction disputes is available in our [Payment Terms and Refund Policy](/payment-terms).",
      ),
    ],
  },
  {
    heading: "Public Profiles and User-Generated Content",
    blocks: [
      p(
        "Certain areas of our platform may allow users, artists and creators to publish information or interact publicly.",
      ),
      p("Information that may be visible to other users includes:"),
      list([
        "Public usernames and display names.",
        "Profile photographs.",
        "Artist biographies.",
        "Published music and multimedia content.",
        "Public comments and reactions.",
        "Competition performances.",
        "Public achievements and rankings.",
        "Social media and streaming platform links.",
        "Other information intentionally submitted for public display.",
      ]),
      p("Please exercise discretion when publishing personal information."),
      p(
        "Information shared publicly may be viewed, copied or redistributed by other individuals beyond our direct control.",
      ),
      p(
        "Removing publicly available content from our platform may not remove copies previously shared, downloaded or retained by independent third parties.",
      ),
    ],
  },
  {
    heading: "Cookies and Similar Technologies",
    blocks: [
      p(
        "Our platform may use cookies, local storage, session storage, service workers and similar technologies to support functionality and improve your experience.",
      ),
      p("These technologies may be used for the following purposes:"),
    ],
    after: [
      p(
        "Non-essential cookies and similar technologies will be subject to applicable consent requirements.",
      ),
      p(
        "You may manage certain preferences through available platform controls or your browser settings. Disabling essential technologies may affect the functionality of some services.",
      ),
    ],
    subsections: [
      {
        heading: "Essential Functionality",
        blocks: [
          p(
            "Supporting account authentication, secure sessions, navigation, payment processes and other core platform features.",
          ),
        ],
      },
      {
        heading: "Preferences and Personalisation",
        blocks: [
          p(
            "Remembering your selected preferences, language settings, display settings and content-related choices.",
          ),
        ],
      },
      {
        heading: "Analytics and Performance",
        blocks: [
          p(
            "Understanding platform usage, identifying technical issues and improving the performance of our services.",
          ),
        ],
      },
      {
        heading: "Security and Fraud Prevention",
        blocks: [
          p(
            "Detecting suspicious activity, protecting accounts and maintaining the integrity of voting and payment systems.",
          ),
        ],
      },
      {
        heading: "Marketing and Advertising",
        blocks: [
          p(
            "Where implemented and permitted, measuring promotional campaigns and delivering relevant marketing experiences.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Progressive Web Application and Device Permissions",
    blocks: [
      p(
        "Future Flip Multimedia may be accessed through a web browser or installed on supported devices as a Progressive Web Application.",
      ),
      p(
        "To provide an improved application experience, the platform may use device-based capabilities such as:",
      ),
      list([
        "Local application storage.",
        "Cached content and offline functionality.",
        "Push notifications.",
        "Media playback controls.",
        "Camera or microphone access for supported features.",
        "File uploads and media selection.",
        "Device-level sharing capabilities.",
      ]),
      p(
        "Where a feature requires access to your device's camera, microphone, notifications or other protected capabilities, permission will be requested where required.",
      ),
      p(
        "You may manage or revoke device permissions through your browser, application or operating system settings.",
      ),
      p(
        "Information stored locally on your device may remain available until it is removed through application controls, browser settings or device storage management.",
      ),
      p(
        "Users accessing the platform through shared or public devices should take appropriate precautions to protect their accounts and locally stored information.",
      ),
    ],
  },
  {
    heading: "How We Share Your Information",
    blocks: [
      p(
        "Future Flip Multimedia may share personal information where reasonably necessary to provide our services, fulfil legal obligations or protect legitimate interests.",
      ),
    ],
    subsections: [
      {
        heading: "13.1 Service Providers",
        blocks: [
          p("We may engage third-party providers to support activities including:"),
          list([
            "Website and application hosting.",
            "Cloud infrastructure and data storage.",
            "Payment processing.",
            "Account authentication.",
            "Email and notification delivery.",
            "Content delivery and multimedia streaming.",
            "Analytics and performance monitoring.",
            "Security and fraud prevention.",
            "Customer support.",
            "Educational service delivery.",
          ]),
          p(
            "Such providers should only process information necessary to perform their authorised functions, subject to applicable contractual and legal safeguards.",
          ),
        ],
      },
      {
        heading: "13.2 Competition and Programme Partners",
        blocks: [
          p(
            "Relevant information may be shared with authorised competition organisers, judges, instructors, event partners or programme administrators where necessary to administer participation, evaluate submissions or deliver requested services.",
          ),
          p(
            "Sponsors and promotional partners may receive aggregated or appropriately anonymised information concerning audience engagement and programme performance.",
          ),
          p(
            "Sharing identifiable information for independent promotional purposes will be subject to applicable legal requirements and permissions.",
          ),
        ],
      },
      {
        heading: "13.3 Legal and Regulatory Authorities",
        blocks: [
          p(
            "We may disclose information where required by applicable law, court order, regulatory obligation or other valid legal process.",
          ),
          p(
            "Information may also be disclosed where reasonably necessary to investigate fraud, protect individuals, enforce legal rights or address serious security concerns.",
          ),
        ],
      },
      {
        heading: "13.4 Business Transfers",
        blocks: [
          p(
            "If Future Flip Multimedia undergoes a merger, acquisition, restructuring, transfer of ownership or similar business transaction, relevant personal information may be transferred as part of that process, subject to applicable data protection requirements.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Third-Party Platforms and External Services",
    blocks: [
      p(
        "Our platform may contain links, embedded content or integrations involving external services, including music streaming platforms, video-sharing services, social networks and payment providers.",
      ),
      p(
        "These may include YouTube, Audiomack, Spotify, Apple Music, SoundCloud and other third-party services.",
      ),
      p(
        "When you access or interact with an external service, that provider may independently collect and process information in accordance with its own privacy policy.",
      ),
      p(
        "Embedded media may also communicate with third-party services when loaded or activated.",
      ),
      p(
        "Future Flip Multimedia does not control the independent privacy practices of external platforms. We encourage you to review their respective privacy policies before providing personal information or using their services.",
      ),
    ],
  },
  {
    heading: "Marketing Communications and Notifications",
    blocks: [
      p(
        "We may communicate with you regarding entertainment releases, artist announcements, upcoming competitions, masterclasses, events, promotional campaigns and other platform developments.",
      ),
      p("Where required, promotional communications will only be sent with your permission."),
      p(
        "You may opt out of marketing communications through available unsubscribe options, account preferences or by contacting us.",
      ),
      p(
        "Opting out of promotional communications does not necessarily prevent us from sending essential service-related messages, including:",
      ),
      list([
        "Account verification messages.",
        "Security alerts.",
        "Payment confirmations.",
        "Important competition updates.",
        "Learning programme notifications.",
        "Responses to support requests.",
        "Notices concerning material changes to our policies or services.",
      ]),
      p(
        "Push notification preferences may also be managed through your device or browser settings.",
      ),
    ],
  },
  {
    heading: "Data Retention",
    blocks: [
      p(
        "We retain personal information only for as long as reasonably necessary to fulfil the purposes for which it was collected, subject to applicable legal, contractual and operational requirements.",
      ),
      p("Retention periods may depend on:"),
      list([
        "The nature and purpose of the information.",
        "The duration of your relationship with the platform.",
        "Competition administration and audit requirements.",
        "Financial and accounting obligations.",
        "Fraud prevention and security requirements.",
        "Outstanding complaints or disputes.",
        "Applicable legal and regulatory requirements.",
      ]),
      p(
        "Certain transaction records, voting records and competition-related information may need to be retained after an account has been closed.",
      ),
      p(
        "Where information is no longer required, it will be deleted, securely disposed of or appropriately anonymised, subject to applicable retention obligations.",
      ),
    ],
  },
  {
    heading: "Data Security",
    blocks: [
      p(
        "Future Flip Multimedia is committed to maintaining appropriate technical and organisational safeguards to protect personal information against unauthorised access, alteration, disclosure, misuse, loss or destruction.",
      ),
      p(
        "Our security approach is intended to address risks associated with account access, payment activities, voting systems, information storage and platform operations.",
      ),
      p(
        "However, no method of electronic transmission or digital storage can be guaranteed to be completely secure.",
      ),
      p(
        "Users are encouraged to protect their accounts by maintaining secure login credentials, avoiding unauthorised sharing of account information and reporting suspected security incidents promptly.",
      ),
      p(
        "Where a personal information breach occurs, we will take appropriate steps to investigate, contain and address the incident, including notifying affected individuals or relevant authorities where legally required.",
      ),
    ],
  },
  {
    heading: "International Data Transfers",
    blocks: [
      p(
        "Future Flip Multimedia may work with technology providers, payment processors, content delivery networks and other service providers operating in different countries.",
      ),
      p(
        "As a result, personal information may be processed or stored outside your country of residence.",
      ),
      p(
        "Where international transfers occur, we will apply safeguards required by applicable data protection laws.",
      ),
      p(
        "Where legally required, further information concerning the destination, legal basis and safeguards applicable to such transfers will be made available to affected users.",
      ),
    ],
  },
  {
    heading: "Children's and Young Users' Privacy",
    blocks: [
      p(
        "Future Flip Multimedia recognises the importance of protecting children and young people within digital entertainment and educational environments.",
      ),
      p(
        "Certain services, competitions, voting activities, purchases and learning programmes may be subject to minimum age requirements.",
      ),
      p(
        "Where applicable law requires parental or legal guardian consent, such consent must be obtained before the relevant personal information is collected or the service is accessed.",
      ),
      p(
        "Age-related eligibility requirements may also be specified in individual competition rules, programme registration requirements or service terms.",
      ),
      p(
        "If we become aware that a child's personal information has been collected without the required authorisation, we will take appropriate steps to address the situation.",
      ),
      p(
        "Parents and legal guardians who have concerns about a child's information may contact us through the details provided in this Privacy Policy.",
      ),
    ],
  },
  {
    heading: "Automated Processing and Personalisation",
    blocks: [
      p(
        "Our platform may use automated technologies to support content recommendations, voting validation, security monitoring, fraud detection and other operational activities.",
      ),
      p(
        "These technologies may analyse information such as content preferences, interaction history, transaction records, device information and voting patterns.",
      ),
      p(
        "Automated processing may help identify suspicious activity, improve recommendations and support the efficient operation of our services.",
      ),
      p(
        "Where automated decisions significantly affect an individual's rights or interests, we will provide applicable information, safeguards and opportunities for review as required by law.",
      ),
      p(
        "Users may contact us to raise concerns regarding automated processing or request clarification concerning decisions affecting their accounts or participation.",
      ),
    ],
  },
  {
    heading: "Your Privacy Rights",
    blocks: [
      p(
        "Depending on your jurisdiction and applicable data protection laws, you may have the right to:",
      ),
      list([
        "Request access to personal information held about you.",
        "Request correction of inaccurate or incomplete information.",
        "Request deletion of eligible personal information.",
        "Request restrictions on certain processing activities.",
        "Object to certain uses of your personal information.",
        "Withdraw previously provided consent.",
        "Request a transferable copy of eligible personal information.",
        "Object to direct marketing.",
        "Request review of certain automated decisions.",
        "Lodge a complaint with a competent data protection authority.",
      ]),
      p(
        "These rights may be subject to lawful exceptions and limitations, including obligations relating to financial records, competition integrity, fraud prevention and legal proceedings.",
      ),
      p(
        "We may request reasonable identity verification before processing a privacy-related request.",
      ),
      p("Requests will be handled within the timeframes required by applicable law."),
    ],
  },
  {
    heading: "Account Closure and Data Deletion",
    blocks: [
      p(
        "You may request closure of your account and deletion of eligible personal information through available account management features or by contacting us.",
      ),
      p(
        "Account closure may result in the loss of access to account-specific services, saved preferences, content collections and learning records, subject to applicable contractual and legal rights.",
      ),
      p(
        "Closing an account does not automatically invalidate previously submitted votes, reverse completed transactions or require the removal of legitimate historical competition results.",
      ),
      p("Certain information may be retained where necessary to:"),
      list([
        "Comply with financial and legal obligations.",
        "Maintain accurate competition records.",
        "Prevent fraud and repeated abuse.",
        "Resolve outstanding disputes.",
        "Establish or defend legal claims.",
        "Fulfil other lawful retention requirements.",
      ]),
      p(
        "Information retained following account closure will remain subject to appropriate privacy and security safeguards.",
      ),
    ],
  },
  {
    heading: "Photography, Videography and Event Coverage",
    blocks: [
      p(
        "As a multimedia and entertainment platform, Future Flip Multimedia may organise, support or cover events involving photography, audio recording, videography, interviews and live broadcasting.",
      ),
      p("Such activities may include:"),
      list([
        "Rap Rampage competitions and cyphers.",
        "Artist performances.",
        "Entertainment events.",
        "Interviews and promotional productions.",
        "Masterclasses and workshops.",
        "Community and creative development initiatives.",
      ]),
      p(
        "Images, recordings and related materials may be processed for event documentation, editorial coverage, entertainment distribution, artist promotion, marketing and historical archiving, where supported by an appropriate legal basis.",
      ),
      p(
        "Where required, participants will be provided with relevant notices and consent or release arrangements.",
      ),
      p(
        "Individuals with concerns regarding the use of their image, voice or personal information in published materials may contact us for assistance.",
      ),
      p(
        "Requests will be assessed in accordance with applicable privacy rights, intellectual property rights, contractual arrangements and legal obligations.",
      ),
    ],
  },
  {
    heading: "Changes to This Privacy Policy",
    blocks: [
      p(
        "Future Flip Multimedia may update this Privacy Policy from time to time to reflect changes in our services, technology, operational practices or applicable legal requirements.",
      ),
      p(
        "The revised version will be published on our platform with an updated revision date.",
      ),
      p(
        "Where changes materially affect how personal information is processed, we will provide appropriate notice and obtain additional consent where required by law.",
      ),
      p("We encourage users to review this Privacy Policy periodically."),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      p(
        "If you have questions, concerns, complaints or requests relating to this Privacy Policy or the processing of your personal information, please contact us using the details below.",
      ),
      { kind: "contact" },
      p(
        "We are committed to addressing privacy-related enquiries responsibly, transparently and within applicable legal timeframes.",
      ),
      p(
        "If you are dissatisfied with our response, you may have the right to contact the relevant data protection or regulatory authority in your jurisdiction.",
      ),
    ],
  },
];
