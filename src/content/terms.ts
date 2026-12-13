import type { PolicyBlock, PolicySection } from "@/components/public/policy-document";

export const termsUpdated = "12 December 2026";

const p = (text: string): PolicyBlock => ({ kind: "p", text });
const list = (items: string[]): PolicyBlock => ({ kind: "list", items });

export const termsSections: PolicySection[] = [
  {
    heading: "Introduction",
    blocks: [
      p(
        "Welcome to Future Flip Multimedia, a digital platform where entertainment, creativity, talent, technology and learning come together.",
      ),
      p(
        "These Terms and Conditions govern your access to and use of [futureflipmultimedia.com](https://www.futureflipmultimedia.com), our Progressive Web Application (PWA), and all associated services, features, content, competitions, educational programmes and digital experiences provided by Future Flip Multimedia.",
      ),
      p(
        "By accessing our platform, creating an account, participating in a competition, submitting a vote, purchasing a service or otherwise using our services, you agree to be bound by these Terms and Conditions to the extent permitted by applicable law.",
      ),
      p(
        "If you do not agree with these Terms and Conditions, you should discontinue your use of the relevant services.",
      ),
      p(
        "We encourage you to read these Terms carefully before engaging with our platform.",
      ),
    ],
  },
  {
    heading: "About Future Flip Multimedia",
    blocks: [
      p(
        "Future Flip Multimedia is an entertainment, multimedia and creative development platform committed to discovering, developing, promoting and connecting talent with audiences and opportunities.",
      ),
      p(
        "Our platform brings together artists, creators, entertainment enthusiasts, industry professionals, learners and communities through services that may include:",
      ),
      list([
        "Music, video and multimedia streaming.",
        "Artist discovery, promotion and talent development.",
        "Rap Rampage and other entertainment competitions.",
        "Free and paid audience voting.",
        "Live performances, cyphers and entertainment events.",
        "Original and exclusive multimedia productions.",
        "Skill development and creative learning programmes.",
        "Masterclasses, workshops and professional development opportunities.",
        "Digital products and premium entertainment experiences.",
        "Community engagement and interactive services.",
        "Brand partnerships and promotional initiatives.",
      ]),
      p(
        "References to \"Future Flip Multimedia\", \"we\", \"us\" or \"our\" throughout these Terms refer to the legal entity responsible for operating the platform.",
      ),
      p(
        "References to \"you\", \"your\" or \"user\" refer to any individual or organisation accessing or using our services.",
      ),
    ],
  },
  {
    heading: "Applicable Policies and Additional Terms",
    blocks: [
      p(
        "These Terms and Conditions should be read alongside our other applicable policies, including:",
      ),
      list([
        "[Privacy Policy](/privacy).",
        "[Voting Rules and Regulations](/vote/rules).",
        "[Payment Terms and Refund Policy](/payment-terms).",
        "Individual competition and participation requirements.",
        "Programme-specific enrolment and attendance conditions.",
        "Any additional terms applicable to particular services, events or promotional activities.",
      ]),
      p(
        "Certain services may be subject to additional requirements communicated before registration, participation or purchase.",
      ),
      p(
        "Where specific terms apply to a particular service, those terms shall govern matters relating specifically to that service, subject to applicable law and any mandatory consumer protections.",
      ),
      p(
        "Our [Privacy Policy](/privacy) separately explains how we collect, use and protect personal information.",
      ),
    ],
  },
  {
    heading: "Eligibility and Access",
    blocks: [
      p(
        "You may access and use Future Flip Multimedia provided that you meet the applicable eligibility requirements and comply with these Terms.",
      ),
      p(
        "Certain features, competitions, paid services and educational programmes may be subject to minimum age requirements, geographical restrictions or other participation criteria.",
      ),
      p(
        "By using a service that is subject to eligibility requirements, you confirm that:",
      ),
      list([
        "You meet the applicable age and participation requirements.",
        "The information you provide is accurate and truthful.",
        "You have the legal capacity or necessary authorisation to participate.",
        "Your use of the service does not violate applicable laws.",
        "You are not subject to an active restriction that prohibits your participation.",
      ]),
      p(
        "Where a user is below the applicable age of legal majority, participation may require the consent or supervision of a parent or legal guardian.",
      ),
      p("Certain services may be restricted exclusively to adults."),
      p(
        "Future Flip Multimedia may request reasonable verification of eligibility where necessary to protect users, maintain competition integrity or comply with legal obligations.",
      ),
    ],
  },
  {
    heading: "User Accounts and Registration",
    subsections: [
      {
        heading: "5.1 Account Creation",
        blocks: [
          p("Certain features of the platform may require you to create a user account."),
          p(
            "When registering, you agree to provide accurate, complete and current information and to update that information where necessary.",
          ),
          p(
            "You must not create an account using another person's identity, provide misleading registration details or impersonate another individual or organisation.",
          ),
        ],
      },
      {
        heading: "5.2 Account Security",
        blocks: [
          p(
            "You are responsible for taking reasonable steps to maintain the confidentiality and security of your account credentials.",
          ),
          p("You agree to:"),
          list([
            "Use secure authentication credentials.",
            "Avoid sharing your login details with unauthorised individuals.",
            "Notify us promptly of suspected unauthorised account access.",
            "Protect your account against misuse.",
            "Use account verification and security features appropriately.",
          ]),
          p(
            "Future Flip Multimedia will take reasonable measures to protect account security but cannot guarantee that unauthorised access will never occur.",
          ),
          p(
            "Responsibility for unauthorised account activity will be determined according to the circumstances and applicable law.",
          ),
        ],
      },
      {
        heading: "5.3 Account Ownership and Restrictions",
        blocks: [
          p(
            "User accounts are intended for the registered individual or authorised organisation.",
          ),
          p(
            "You must not sell, transfer, rent or otherwise provide unauthorised access to your account.",
          ),
          p(
            "Creating multiple accounts for the purpose of circumventing voting limits, manipulating competitions, exploiting promotional offers or avoiding platform restrictions is prohibited.",
          ),
          p(
            "We may restrict or suspend accounts where there are reasonable grounds to suspect misuse, fraud or violations of these Terms.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Permitted Use of the Platform",
    blocks: [
      p(
        "Future Flip Multimedia grants eligible users a limited, non-exclusive, non-transferable and revocable right to access and use the platform in accordance with these Terms.",
      ),
      p(
        "You may use the platform for legitimate personal, entertainment, educational and authorised professional purposes.",
      ),
      p(
        "Unless expressly authorised, access to the platform does not grant you ownership of its software, content, branding, intellectual property or underlying technology.",
      ),
      p(
        "You agree to use our services responsibly, respectfully and in a manner that does not interfere with the rights, safety or experience of other users.",
      ),
    ],
  },
  {
    heading: "Acceptable Conduct and Prohibited Activities",
    blocks: [
      p(
        "Future Flip Multimedia seeks to maintain an inclusive, creative and respectful environment for artists, audiences, learners and communities.",
      ),
      p("You must not use the platform to:"),
      list([
        "Engage in fraudulent, unlawful or deceptive activities.",
        "Impersonate artists, contestants, employees, partners or other individuals.",
        "Harass, threaten, intimidate or unlawfully discriminate against others.",
        "Publish defamatory, exploitative or unlawfully harmful content.",
        "Distribute hate speech or content that unlawfully incites violence.",
        "Publish another person's private information without appropriate authorisation.",
        "Upload malicious software, harmful code or unauthorised scripts.",
        "Attempt to gain unauthorised access to accounts, systems or restricted areas.",
        "Interfere with the security, functionality or availability of the platform.",
        "Manipulate voting systems, competition results, streaming statistics or engagement metrics.",
        "Use bots, automated scripts or artificial engagement services without authorisation.",
        "Circumvent payment requirements or access restrictions.",
        "Distribute unsolicited advertising, spam or deceptive promotional material.",
        "Infringe copyright, trademarks or other intellectual property rights.",
        "Misrepresent an affiliation with Future Flip Multimedia or its partners.",
        "Exploit technical errors, vulnerabilities or system limitations for personal advantage.",
      ]),
      p(
        "Legitimate artistic expression, creative performance, competitive lyricism and constructive criticism are welcome, provided they remain within applicable laws, competition requirements and platform standards.",
      ),
      p(
        "We recognise that music, hip-hop and other forms of artistic expression may contain mature themes, strong language or challenging social commentary. Such expression will be assessed within its context and will not automatically constitute a violation of these Terms.",
      ),
    ],
  },
  {
    heading: "Intellectual Property Rights",
    subsections: [
      {
        heading: "8.1 Platform Ownership",
        blocks: [
          p(
            "The Future Flip Multimedia platform, including its original design, software, interfaces, graphics, visual identity, logos, branding, original productions, written materials and proprietary features, is owned by or lawfully licensed to Future Flip Multimedia.",
          ),
          p(
            "These materials are protected by applicable copyright, trademark and other intellectual property laws.",
          ),
          p("Unless expressly permitted, you may not:"),
          list([
            "Reproduce or redistribute proprietary platform content.",
            "Copy or commercially exploit our branding or visual identity.",
            "Modify or create derivative works from protected materials.",
            "Republish original productions without appropriate permission.",
            "Sell or sublicense access to protected content.",
            "Reverse-engineer proprietary software except where permitted by law.",
            "Remove copyright notices, watermarks or ownership identifiers.",
          ]),
        ],
      },
      {
        heading: "8.2 Third-Party Intellectual Property",
        blocks: [
          p(
            "Music, recordings, photographs, videos, artist names, logos and other materials belonging to third parties remain the property of their respective rights holders.",
          ),
          p(
            "The availability of such materials on our platform does not transfer ownership to Future Flip Multimedia or its users.",
          ),
          p(
            "Third-party trademarks and streaming platform logos are used for identification, attribution or authorised integration purposes, subject to applicable rights and permissions.",
          ),
          p(
            "Their appearance does not necessarily imply sponsorship, endorsement or a formal partnership.",
          ),
        ],
      },
      {
        heading: "8.3 Future Flip Multimedia and Rap Rampage Branding",
        blocks: [
          p(
            "The names, logos, visual identities and original branded materials associated with Future Flip Multimedia, Rap Rampage and other proprietary initiatives are protected to the extent provided by applicable law.",
          ),
          p(
            "Unauthorised commercial use, misleading representation or reproduction of these materials is prohibited.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Music, Video and Multimedia Streaming",
    blocks: [
      p(
        "Future Flip Multimedia may provide access to music, videos, interviews, performances, live broadcasts, podcasts and other multimedia content.",
      ),
      p(
        "Content may be hosted directly on our platform, provided by authorised creators or made available through third-party integrations.",
      ),
      p(
        "Unless otherwise stated, streaming access is provided for personal and authorised use.",
      ),
      p("You must not:"),
      list([
        "Record, reproduce or redistribute protected streams without permission.",
        "Extract audio or video through unauthorised downloading tools.",
        "Circumvent digital rights management or access restrictions.",
        "Publicly broadcast protected content without the necessary rights.",
        "Resell access to streaming services.",
        "Artificially inflate playback counts, views or engagement statistics.",
      ]),
      p(
        "Content availability may vary according to licensing arrangements, geographical restrictions, artist permissions, technical requirements and third-party platform availability.",
      ),
      p(
        "The presence of content on Future Flip Multimedia does not guarantee its permanent availability.",
      ),
      p(
        "Where content is purchased rather than accessed through a free service, any changes to its availability will be handled in accordance with the applicable purchase terms and consumer protection requirements.",
      ),
    ],
  },
  {
    heading: "Artist, Creator and Contestant Participation",
    blocks: [
      p(
        "Future Flip Multimedia may provide opportunities for artists, performers, creators and contestants to showcase their talent, promote their work and participate in entertainment initiatives.",
      ),
      p(
        "By submitting an application, creating an artist profile or participating in a programme, you agree to comply with the applicable participation requirements.",
      ),
      p("You confirm that:"),
      list([
        "Information submitted about your identity, experience and creative work is accurate.",
        "You have the necessary rights and permissions to submit the relevant materials.",
        "Your participation does not knowingly violate existing contractual obligations.",
        "You will respect other participants, organisers, judges and audiences.",
        "You will comply with applicable competition and programme requirements.",
      ]),
      p(
        "Participation does not automatically establish an employment relationship, management agreement, recording contract, agency relationship or exclusive representation arrangement with Future Flip Multimedia.",
      ),
      p("Any such relationship must be established through a separate agreement."),
      p(
        "Registration, participation or promotion on the platform does not guarantee commercial success, sponsorship, industry representation, financial compensation or future opportunities.",
      ),
    ],
  },
  {
    heading: "User-Generated Content and Creative Submissions",
    subsections: [
      {
        heading: "11.1 Ownership of Your Content",
        blocks: [
          p(
            "Future Flip Multimedia respects the intellectual property and creative ownership of artists, performers and users.",
          ),
          p(
            "Unless otherwise agreed in writing, you retain ownership of original content that you lawfully create and submit to the platform.",
          ),
          p("Such content may include:"),
          list([
            "Music and audio recordings.",
            "Videos and performances.",
            "Photographs and artwork.",
            "Artist biographies.",
            "Written submissions.",
            "Comments and reviews.",
            "Competition entries.",
            "Creative assignments and educational submissions.",
          ]),
        ],
      },
      {
        heading: "11.2 Permission to Use Submitted Content",
        blocks: [
          p(
            "When you submit content for publication, promotion or participation in a platform feature, you grant Future Flip Multimedia a non-exclusive, worldwide, royalty-free licence to use that content to the extent reasonably necessary for the purpose for which it was submitted.",
          ),
          p(
            "Depending on the nature of the submission, this may include permission to:",
          ),
          list([
            "Host, store and display the content.",
            "Stream or distribute the content through authorised platform features.",
            "Reproduce the content for technical and operational purposes.",
            "Format, resize or adapt the content for different devices and media channels.",
            "Promote the relevant artist, competition, event or programme.",
            "Create excerpts or promotional previews consistent with the purpose of the submission.",
          ]),
          p("This permission does not transfer ownership of your intellectual property."),
          p(
            "Separate permission or contractual arrangements may be required for commercial licensing, independent monetisation, sponsorship campaigns or other uses beyond the original purpose of your submission.",
          ),
          p(
            "The licence generally continues while the content remains available through the relevant service. Removal requests and any continuing use of previously published promotional materials, historical competition records or completed productions will be handled according to applicable law and any separately agreed participation terms.",
          ),
        ],
      },
      {
        heading: "11.3 Responsibility for Submitted Content",
        blocks: [
          p(
            "You are responsible for ensuring that submitted content does not infringe the rights of others.",
          ),
          p("This includes obtaining necessary permissions relating to:"),
          list([
            "Musical compositions and lyrics.",
            "Instrumentals, beats and samples.",
            "Sound recordings.",
            "Photography and videography.",
            "Performances and appearances.",
            "Third-party trademarks.",
            "Personal images and recordings.",
          ]),
          p(
            "Submitting content does not guarantee its publication, promotion or acceptance into a competition.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Content Moderation and Reporting",
    blocks: [
      p(
        "Future Flip Multimedia may review, restrict, remove or decline to publish content where there are reasonable grounds to believe that it:",
      ),
      list([
        "Violates these Terms or applicable programme requirements.",
        "Infringes intellectual property or privacy rights.",
        "Contains fraudulent or misleading information.",
        "Creates a material risk to the safety of users.",
        "Violates applicable laws.",
        "Interferes with the integrity of competitions or platform operations.",
      ]),
      p(
        "We may also apply age-related restrictions or content warnings where appropriate.",
      ),
      p(
        "Users may report inappropriate content, suspected infringement, abusive conduct or other concerns through available reporting features or official support channels.",
      ),
      p(
        "Where reasonably practicable and legally permitted, affected users will be informed of significant moderation decisions and provided with an opportunity to raise concerns or request a review.",
      ),
      p(
        "Immediate restrictions may be necessary in cases involving serious security risks, unlawful activity or urgent safety concerns.",
      ),
    ],
  },
  {
    heading: "Rap Rampage and Entertainment Competitions",
    blocks: [
      p(
        "Future Flip Multimedia may organise, promote, administer or support entertainment competitions, including Rap Rampage, cyphers, talent showcases, performance challenges and other creative initiatives.",
      ),
      p("Each competition may have its own requirements concerning:"),
      list([
        "Registration and eligibility.",
        "Auditions and qualification stages.",
        "Competition categories.",
        "Performance requirements.",
        "Submission deadlines.",
        "Judging criteria.",
        "Audience voting.",
        "Competition progression.",
        "Elimination procedures.",
        "Prizes and recognition.",
        "Disqualification and dispute resolution.",
      ]),
      p(
        "Participants are responsible for reviewing and complying with the rules applicable to their chosen competition.",
      ),
      p(
        "Future Flip Multimedia may appoint judges, moderators, administrators and other authorised personnel to oversee competition activities.",
      ),
      p(
        "Competition decisions will be made in accordance with the published rules, applicable judging criteria and verified results.",
      ),
      p(
        "We may investigate irregularities, correct administrative errors and take reasonable measures to preserve competition integrity.",
      ),
      p(
        "Material changes to competition arrangements will be communicated where reasonably practicable, particularly where they affect eligibility, voting, prizes or participant obligations.",
      ),
    ],
  },
  {
    heading: "Free and Paid Audience Voting",
    subsections: [
      {
        heading: "14.1 Voting Opportunities",
        blocks: [
          p(
            "Future Flip Multimedia may provide audience voting features that allow users to support their favourite artists, performers and contestants.",
          ),
          p("Depending on the competition or voting category, voting may be:"),
          list([
            "Entirely free of charge.",
            "Available through paid voting.",
            "Offered through a combination of free and paid votes.",
            "Subject to daily, periodic or competition-specific limits.",
            "Restricted to eligible or verified users.",
          ]),
          p(
            "The applicable voting arrangements will be communicated through the relevant competition or voting interface.",
          ),
        ],
      },
      {
        heading: "14.2 Free Voting",
        blocks: [
          p(
            "Free voting allows eligible users to support contestants without making a financial payment.",
          ),
          p(
            "Free votes may be subject to verification requirements, voting limits and designated voting periods.",
          ),
          p(
            "Users must not attempt to obtain additional free votes through fraudulent accounts, automated systems or other unauthorised methods.",
          ),
        ],
      },
      {
        heading: "14.3 Paid Voting",
        blocks: [
          p(
            "Where paid voting is available, users may voluntarily make a payment to obtain or submit votes in support of their selected artist or contestant.",
          ),
          p(
            "The applicable price, currency, number of votes and any relevant conditions will be communicated before payment confirmation.",
          ),
          p(
            "Paid voting is optional unless a particular voting category is expressly designated as a paid voting category.",
          ),
          p("Purchasing votes does not:"),
          list([
            "Guarantee that a selected contestant will win.",
            "Provide ownership or financial interest in an artist.",
            "Create an investment or entitlement to financial returns.",
            "Establish a contractual relationship between the voter and contestant.",
            "Guarantee personal access to, or recognition from, the supported artist.",
          ]),
          p(
            "Payments for votes are payments for the voting service. They should not be understood as charitable donations or direct financial contributions to an artist unless expressly stated and explained for the relevant campaign.",
          ),
        ],
      },
      {
        heading: "14.4 Voting Integrity",
        blocks: [
          p(
            "Future Flip Multimedia reserves the right to investigate suspected voting irregularities and invalidate votes that are reasonably determined to be fraudulent, manipulated, unauthorised or otherwise inconsistent with the applicable rules.",
          ),
          p(
            "Legitimate paid votes will be handled in accordance with the published voting conditions.",
          ),
          p(
            "Any refund entitlement arising from invalidated, failed or incorrectly processed paid votes will be assessed under our [Payment Terms and Refund Policy](/payment-terms) and applicable law.",
          ),
          p(
            "Detailed provisions concerning voting eligibility, vote counting, voting periods, results, disputes and disqualification are contained in our [Voting Rules and Regulations](/vote/rules).",
          ),
        ],
      },
    ],
  },
  {
    heading: "Competition Results, Rankings and Awards",
    blocks: [
      p(
        "Competition standings, leaderboards, vote totals and other displayed results may be provisional until the relevant verification and review processes have been completed.",
      ),
      p(
        "Displayed rankings may change as additional votes are received, results are validated or legitimate administrative corrections are made.",
      ),
      p(
        "Where competitions involve both audience voting and professional judging, the final outcome will be determined using the criteria and weighting published for the relevant competition.",
      ),
      p(
        "Future Flip Multimedia may withhold the announcement of results while credible allegations of fraud, technical errors or competition irregularities are investigated.",
      ),
      p(
        "Prizes, awards and other benefits will be subject to the published competition conditions.",
      ),
      p(
        "Where a winner is found to have materially violated competition rules, appropriate corrective measures may be taken, including disqualification or reassignment of an award, subject to applicable law and reasonable review procedures.",
      ),
      p(
        "Finalised results remain subject to legitimate correction where material errors or misconduct are subsequently established.",
      ),
    ],
  },
  {
    heading: "Payments and Paid Services",
    blocks: [
      p("Certain Future Flip Multimedia services may require payment."),
      p("These may include:"),
      list([
        "Paid audience voting.",
        "Skill development programmes.",
        "Masterclasses and workshops.",
        "Premium multimedia content.",
        "Digital products and resources.",
        "Event registrations.",
        "Other paid entertainment or educational services.",
      ]),
      p(
        "Before completing a purchase, users will be provided with relevant information concerning the service, applicable price, currency and material purchase conditions.",
      ),
      p(
        "You agree to use authorised payment methods and provide accurate information when completing a transaction.",
      ),
      p(
        "Payments may be facilitated through third-party payment gateways, financial institutions, mobile money operators or other supported payment providers.",
      ),
      p(
        "A payment initiation or pending transaction does not necessarily constitute successful payment.",
      ),
      p(
        "Access to paid services or allocation of purchased votes may depend on successful payment verification.",
      ),
      p(
        "Further information concerning transaction processing, failed payments, cancellations, refunds and payment disputes is provided in our [Payment Terms and Refund Policy](/payment-terms).",
      ),
      p(
        "Nothing in these Terms excludes mandatory consumer rights relating to paid services.",
      ),
    ],
  },
  {
    heading: "Skill Development, Masterclasses and Educational Services",
    subsections: [
      {
        heading: "17.1 Educational Opportunities",
        blocks: [
          p(
            "Future Flip Multimedia may offer learning experiences designed to support creative, professional and personal development.",
          ),
          p("These may include:"),
          list([
            "Music production.",
            "Songwriting and performance.",
            "Multimedia production.",
            "Photography and videography.",
            "Digital content creation.",
            "Creative entrepreneurship.",
            "Entertainment industry development.",
            "Technical and professional skills.",
            "Masterclasses led by industry professionals.",
            "Workshops, mentorship and other learning opportunities.",
          ]),
          p(
            "Programme availability, delivery formats, instructors, schedules, learning outcomes and access conditions may vary.",
          ),
        ],
      },
      {
        heading: "17.2 Enrolment and Participation",
        blocks: [
          p(
            "By enrolling in a programme, you agree to comply with the applicable registration requirements, attendance expectations and learning conditions.",
          ),
          p(
            "Participants are expected to engage respectfully with instructors, facilitators and other learners.",
          ),
          p(
            "Access to paid programmes may be conditional upon successful payment and satisfaction of any stated eligibility requirements.",
          ),
        ],
      },
      {
        heading: "17.3 Educational Materials",
        blocks: [
          p(
            "Course materials, recordings, presentations, worksheets, learning resources and other instructional content are provided for authorised learning purposes.",
          ),
          p("Unless expressly permitted, you must not:"),
          list([
            "Redistribute paid learning materials.",
            "Record live sessions without appropriate permission.",
            "Share restricted course access with unauthorised individuals.",
            "Resell educational content.",
            "Commercially reproduce instructional materials.",
            "Present another person's work as your own.",
          ]),
        ],
      },
      {
        heading: "17.4 Certificates and Recognition",
        blocks: [
          p(
            "Certain programmes may provide certificates of participation, completion or achievement.",
          ),
          p(
            "Where applicable, certificates will be issued subject to the published completion and assessment requirements.",
          ),
          p(
            "A Future Flip Multimedia certificate does not constitute a formal academic qualification, professional licence or accredited certification unless expressly stated.",
          ),
        ],
      },
      {
        heading: "17.5 Learning Outcomes",
        blocks: [
          p("We aim to provide valuable and relevant educational experiences."),
          p(
            "However, participation in a programme does not guarantee employment, professional advancement, income, business success, artistic recognition or any particular personal outcome.",
          ),
          p(
            "Individual outcomes depend on factors including participation, practice, experience and external circumstances.",
          ),
          p(
            "This does not affect our obligation to deliver paid educational services as described and with the standard of care required by applicable law.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Events, Photography and Multimedia Coverage",
    blocks: [
      p(
        "Future Flip Multimedia may organise, promote or participate in events involving photography, videography, interviews, audio recordings and live broadcasting.",
      ),
      p(
        "These activities may include competitions, cyphers, concerts, workshops, masterclasses, interviews and community initiatives.",
      ),
      p(
        "Event participants may be informed of recording and coverage arrangements through event notices, registration conditions or separate participation agreements.",
      ),
      p("Where appropriate, recordings and photographs may be used for:"),
      list([
        "Event documentation.",
        "Entertainment productions.",
        "Artist promotion.",
        "Editorial coverage.",
        "Competition highlights.",
        "Marketing and promotional activities.",
        "Historical archiving.",
        "Authorised multimedia distribution.",
      ]),
      p(
        "Where consent, image releases or additional permissions are legally required, these will be obtained through appropriate arrangements.",
      ),
      p(
        "Attendance at an event does not automatically constitute unlimited consent to every possible commercial use of an individual's image, voice or performance.",
      ),
      p(
        "The processing of personal information associated with event coverage is further explained in our [Privacy Policy](/privacy).",
      ),
    ],
  },
  {
    heading: "Sponsorships, Advertising and Partnerships",
    blocks: [
      p(
        "Future Flip Multimedia may collaborate with sponsors, advertisers, media organisations, entertainment companies, educational institutions and other commercial or community partners.",
      ),
      p(
        "The platform may feature sponsored content, promotional campaigns, branded experiences, advertisements and partnership-related initiatives.",
      ),
      p(
        "Sponsored or commercially influenced content will be identified where required by applicable law.",
      ),
      p(
        "The presence of a third-party brand, product or service does not necessarily constitute an endorsement or guarantee by Future Flip Multimedia.",
      ),
      p(
        "Users should independently assess third-party offers and review any applicable conditions before entering into separate transactions or agreements.",
      ),
      p(
        "Unless expressly stated, sponsorship arrangements do not provide sponsors with authority to alter competition results or interfere with published judging and voting procedures.",
      ),
    ],
  },
  {
    heading: "Third-Party Services and External Links",
    blocks: [
      p("Our platform may integrate with or provide links to external services, including:"),
      list([
        "YouTube and YouTube Music.",
        "Audiomack.",
        "Spotify.",
        "Apple Music.",
        "SoundCloud.",
        "Other music and multimedia streaming platforms.",
        "Social media networks.",
        "Payment service providers.",
        "External educational and communication services.",
      ]),
      p(
        "Third-party services may be governed by their own terms, privacy policies, licensing arrangements and technical requirements.",
      ),
      p(
        "Future Flip Multimedia does not control the independent operation of these services.",
      ),
      p(
        "We are not responsible for independent third-party conduct, content or service interruptions beyond our reasonable control, except where responsibility is imposed by applicable law or arises from our own actions or obligations.",
      ),
      p(
        "Access to an external service may require a separate account, subscription or payment.",
      ),
    ],
  },
  {
    heading: "Progressive Web Application and Technical Requirements",
    blocks: [
      p(
        "Future Flip Multimedia may be accessed through supported web browsers or installed as a Progressive Web Application on compatible devices.",
      ),
      p("Certain features may depend on:"),
      list([
        "Internet connectivity.",
        "Browser and operating system compatibility.",
        "Device capabilities.",
        "Available storage.",
        "Application updates.",
        "Device permissions.",
        "Third-party service availability.",
      ]),
      p(
        "Users are responsible for maintaining compatible devices and reasonable internet access.",
      ),
      p(
        "Standard internet, mobile data or telecommunications charges imposed by your service provider may apply.",
      ),
      p(
        "Certain features may be available offline where supported. However, activities requiring real-time verification, including voting, payments and live streaming, may require an active internet connection.",
      ),
      p(
        "Offline actions should not be considered successfully completed until they have been synchronised and confirmed by the relevant platform systems.",
      ),
    ],
  },
  {
    heading: "Service Availability and Platform Updates",
    blocks: [
      p(
        "Future Flip Multimedia aims to provide a reliable, accessible and continuously improving digital experience.",
      ),
      p("However, uninterrupted availability cannot be guaranteed."),
      p("Services may occasionally be affected by:"),
      list([
        "Scheduled maintenance.",
        "Technical updates.",
        "Network interruptions.",
        "Security incidents.",
        "Third-party service disruptions.",
        "Licensing changes.",
        "Unexpected operational circumstances.",
      ]),
      p(
        "We may introduce, modify, improve or discontinue features as part of the ongoing development of the platform.",
      ),
      p(
        "Where changes materially affect a purchased service, active competition or existing contractual commitment, we will take reasonable steps to communicate the changes and address affected users' applicable rights.",
      ),
      p(
        "Platform updates will not automatically remove rights or benefits that users are legally entitled to retain.",
      ),
    ],
  },
  {
    heading: "Account Suspension and Termination",
    blocks: [
      p(
        "Future Flip Multimedia may temporarily restrict, suspend or terminate access to certain services where there are reasonable grounds to establish that a user:",
      ),
      list([
        "Has materially violated these Terms.",
        "Has engaged in fraudulent or unlawful activities.",
        "Has manipulated voting or competition systems.",
        "Has infringed the rights of other individuals.",
        "Presents a material security or safety risk.",
        "Has repeatedly engaged in prohibited conduct.",
        "Has attempted to circumvent legitimate platform restrictions.",
      ]),
      p(
        "The nature and duration of restrictions will depend on the circumstances and seriousness of the conduct.",
      ),
      p(
        "Where reasonably practicable, users will be informed of significant account restrictions and provided with an opportunity to seek clarification or review.",
      ),
      p(
        "Users may also voluntarily close their accounts through available account management features or official support channels.",
      ),
      p(
        "Account closure or suspension does not automatically extinguish outstanding contractual obligations, legitimate competition records or accrued legal rights.",
      ),
      p(
        "Any remaining entitlement to paid services or refunds will be assessed in accordance with applicable terms and law.",
      ),
    ],
  },
  {
    heading: "Intellectual Property Complaints",
    blocks: [
      p(
        "Future Flip Multimedia respects the rights of artists, creators, copyright owners and other intellectual property holders.",
      ),
      p(
        "If you believe that material available through our platform infringes your intellectual property rights, you may submit a complaint through our official support channels.",
      ),
      p("Your complaint should include, where applicable:"),
      list([
        "Your name and contact information.",
        "Identification of the protected work.",
        "Identification or location of the allegedly infringing material.",
        "An explanation of the alleged infringement.",
        "Evidence of ownership or authority to act on behalf of the rights holder.",
        "Any additional information reasonably necessary to investigate the complaint.",
      ]),
      p(
        "We may request further information, restrict access to disputed material or take other appropriate action while a complaint is investigated.",
      ),
      p(
        "Affected users may be provided with an opportunity to respond where appropriate and permitted by law.",
      ),
      p(
        "Knowingly submitting fraudulent or misleading intellectual property complaints is prohibited.",
      ),
    ],
  },
  {
    heading: "Disclaimer of Warranties",
    blocks: [
      p(
        "Future Flip Multimedia takes reasonable steps to provide accurate information, reliable services and meaningful entertainment and educational experiences.",
      ),
      p(
        "Nevertheless, certain aspects of the platform may depend on third-party content, user submissions, external infrastructure and circumstances outside our reasonable control.",
      ),
      p("To the extent permitted by applicable law, we do not guarantee that:"),
      list([
        "Every service will be available without interruption.",
        "All third-party or user-generated information will be accurate or complete.",
        "Every technical issue will be resolved immediately.",
        "Content will remain permanently available.",
        "Participation will result in particular artistic, educational or commercial outcomes.",
        "The platform will be compatible with every device or browser.",
      ]),
      p(
        "Opinions expressed by artists, performers, instructors, contestants and other contributors are their own and do not necessarily represent the views of Future Flip Multimedia.",
      ),
      p(
        "Nothing in this section excludes warranties, service standards or consumer protections that cannot lawfully be excluded.",
      ),
    ],
  },
  {
    heading: "Limitation of Liability",
    blocks: [
      p(
        "To the extent permitted by applicable law, Future Flip Multimedia will not be responsible for losses arising solely from circumstances outside its reasonable control, including:",
      ),
      list([
        "Independent telecommunications or internet service failures.",
        "Unauthorised activities of unrelated third parties.",
        "Misuse of the platform by other users.",
        "Independent third-party service interruptions.",
        "Unauthorised redistribution of publicly shared content by unrelated parties.",
        "A user's failure to comply with applicable participation requirements.",
        "Personal or commercial outcomes that were not expressly guaranteed.",
      ]),
      p(
        "Where permitted by law, neither party will be liable for indirect or consequential losses that were not reasonably foreseeable when the relevant agreement was entered into.",
      ),
      p(
        "Nothing in these Terms excludes or limits liability for fraud, fraudulent misrepresentation, death or personal injury caused by negligence, or any other liability that cannot lawfully be excluded or limited.",
      ),
      p(
        "Nothing in these Terms removes your statutory rights as a consumer or excuses Future Flip Multimedia from responsibility for its own legally actionable conduct.",
      ),
    ],
  },
  {
    heading: "Responsibility for Unlawful Conduct",
    blocks: [
      p(
        "Users may be held responsible, to the extent permitted by applicable law, for losses, damages or third-party claims directly resulting from their deliberate unlawful conduct, fraudulent activities, infringement of intellectual property rights or material misuse of the platform.",
      ),
      p(
        "Any claim arising under this section must be reasonable, proportionate and supported by the relevant circumstances.",
      ),
      p(
        "This section does not require users to compensate Future Flip Multimedia for losses attributable to our own negligence, misconduct or failure to fulfil our legal obligations.",
      ),
    ],
  },
  {
    heading: "Circumstances Beyond Reasonable Control",
    blocks: [
      p(
        "Future Flip Multimedia may experience delays or interruptions resulting from circumstances beyond its reasonable control.",
      ),
      p("These may include:"),
      list([
        "Natural disasters.",
        "Severe weather conditions.",
        "Public emergencies.",
        "Government restrictions.",
        "Widespread telecommunications failures.",
        "Major infrastructure disruptions.",
        "Civil disturbances.",
        "Unavoidable third-party service failures.",
        "Other extraordinary circumstances that could not reasonably have been prevented.",
      ]),
      p(
        "Where such circumstances affect an event, competition, masterclass or paid service, we will take reasonable steps to minimise disruption and communicate relevant updates.",
      ),
      p(
        "Depending on the circumstances, appropriate arrangements may include rescheduling, alternative delivery, service credits or refunds.",
      ),
      p(
        "Any applicable consumer rights and contractual remedies will remain protected.",
      ),
    ],
  },
  {
    heading: "Privacy and Personal Information",
    blocks: [
      p("Your privacy is important to Future Flip Multimedia."),
      p(
        "Personal information collected through the platform is processed in accordance with our [Privacy Policy](/privacy) and applicable data protection requirements.",
      ),
      p("Our Privacy Policy explains:"),
      list([
        "The information we collect.",
        "How information is used and protected.",
        "Voting and transaction-related data processing.",
        "Information sharing arrangements.",
        "Cookies and similar technologies.",
        "Data retention practices.",
        "Your applicable privacy rights.",
      ]),
      p(
        "Acceptance of these Terms does not constitute blanket consent to all personal information processing activities.",
      ),
      p(
        "Where separate consent is required by law, it will be requested through appropriate mechanisms.",
      ),
    ],
  },
  {
    heading: "Complaints and Dispute Resolution",
    blocks: [
      p(
        "We encourage users to contact Future Flip Multimedia directly if they experience difficulties, have concerns about our services or wish to raise a complaint.",
      ),
      p("Complaints may relate to:"),
      list([
        "Account access and restrictions.",
        "Competition administration.",
        "Voting irregularities.",
        "Payment and transaction issues.",
        "Educational programme delivery.",
        "Content moderation.",
        "Intellectual property concerns.",
        "Other platform-related matters.",
      ]),
      p(
        "Users should provide sufficient information to allow the relevant matter to be investigated, including transaction references, competition details or supporting evidence where applicable.",
      ),
      p(
        "Future Flip Multimedia will seek to address complaints fairly, reasonably and within applicable legal timeframes.",
      ),
      p(
        "Where a matter cannot be resolved internally, users may pursue available dispute resolution mechanisms, regulatory complaints or legal remedies.",
      ),
      p(
        "Nothing in these Terms prevents a user from exercising statutory rights or seeking assistance from a competent authority or court.",
      ),
    ],
  },
  {
    heading: "Governing Law and Jurisdiction",
    blocks: [
      p(
        "These Terms and Conditions shall be governed by the laws of Sierra Leone, subject to any mandatory laws and consumer protections applicable in the user's jurisdiction.",
      ),
      p(
        "Disputes arising from these Terms or the use of our services may be referred to the competent courts or other legally recognised dispute resolution bodies.",
      ),
      p(
        "Where applicable law grants users the right to bring proceedings in their country of residence or another competent jurisdiction, nothing in these Terms shall restrict that right.",
      ),
    ],
  },
  {
    heading: "Changes to These Terms and Conditions",
    blocks: [
      p(
        "Future Flip Multimedia may revise these Terms and Conditions to reflect changes in our services, operational requirements, technology, competition structures or applicable laws.",
      ),
      p(
        "Updated Terms will be published on our platform with a revised last updated date.",
      ),
      p(
        "Where changes are material, we will provide appropriate notice before they take effect and obtain renewed acceptance where required.",
      ),
      p(
        "Changes will not retrospectively alter completed transactions, validly submitted votes or existing contractual rights unless permitted by law and supported by the applicable arrangements.",
      ),
      p("Users are encouraged to review these Terms periodically."),
    ],
  },
  {
    heading: "Severability and Waiver",
    blocks: [
      p(
        "If any provision of these Terms is determined to be unlawful, invalid or unenforceable, that provision shall be limited or removed to the extent necessary.",
      ),
      p(
        "The remaining provisions shall continue to apply where they can lawfully operate independently.",
      ),
      p(
        "A failure or delay by Future Flip Multimedia to enforce a particular provision does not automatically constitute a waiver of its right to enforce that provision in the future.",
      ),
    ],
  },
  {
    heading: "Entire Agreement",
    blocks: [
      p(
        "These Terms and Conditions, together with any applicable service-specific agreements, competition rules and purchase conditions, constitute the agreement between you and Future Flip Multimedia concerning your use of the relevant services.",
      ),
      p(
        "Separate written agreements relating to artist representation, commercial partnerships, content licensing, sponsorships or professional engagements shall continue to govern the matters specifically addressed within those agreements.",
      ),
      p(
        "Nothing in this section excludes legally binding representations, statutory obligations or consumer rights.",
      ),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      p(
        "For questions, complaints, support requests or enquiries concerning these Terms and Conditions, please contact us through our official communication channels.",
      ),
      p("**Future Flip Multimedia**"),
      p(
        "**Website:** [https://www.futureflipmultimedia.com](https://www.futureflipmultimedia.com)",
      ),
      p(
        "**General Enquiries and Support:** [info@futureflipmultimedia.com](mailto:info@futureflipmultimedia.com) and [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p("**Legal and Compliance Enquiries:** To be announced"),
      p(
        "**Registered Business Address:** Blackhall Road, Freetown, Sierra Leone",
      ),
      p(
        "Future Flip Multimedia remains committed to building a trusted digital environment that celebrates creativity, supports emerging talent, encourages learning and delivers meaningful entertainment experiences.",
      ),
      p("© Future Flip Multimedia. All rights reserved."),
    ],
  },
];
