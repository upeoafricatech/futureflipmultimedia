import type { PolicyBlock, PolicySection } from "@/components/public/policy-document";

export const votingRulesUpdated = "12 December 2026";

const p = (text: string): PolicyBlock => ({ kind: "p", text });
const list = (items: string[]): PolicyBlock => ({ kind: "list", items });
const steps = (items: string[]): PolicyBlock => ({ kind: "steps", items });

export const votingRulesSections: PolicySection[] = [
  {
    heading: "Introduction",
    blocks: [
      p(
        "At Future Flip Multimedia, we believe that audiences play an important role in discovering, celebrating and supporting creative talent.",
      ),
      p(
        "Our voting platform is designed to give fans, supporters and entertainment enthusiasts an opportunity to actively participate in the journeys of their favourite artists, performers and contestants.",
      ),
      p(
        "These Voting Rules and Regulations govern all audience voting activities conducted through [futureflipmultimedia.com](https://www.futureflipmultimedia.com), our Progressive Web Application (PWA), and other officially designated Future Flip Multimedia voting channels.",
      ),
      p(
        "These rules apply to Rap Rampage and other competitions, talent showcases, entertainment programmes, awards, campaigns and initiatives administered or supported by Future Flip Multimedia.",
      ),
      p(
        "Our objective is to maintain a voting environment that is accessible, transparent, fair, secure and credible, while protecting the interests of contestants, voters, organisers and competition partners.",
      ),
      p(
        "By participating in any voting activity, you agree to comply with these rules and any additional conditions applicable to the relevant competition.",
      ),
    ],
  },
  {
    heading: "Scope and Application",
    blocks: [
      p("These Voting Rules and Regulations apply to:"),
      list([
        "Free audience voting.",
        "Paid audience voting.",
        "Artist and contestant voting campaigns.",
        "Rap Rampage competitions and cyphers.",
        "Talent discovery and development programmes.",
        "Entertainment awards and recognition initiatives.",
        "Public popularity contests.",
        "Audience choice awards.",
        "Competition qualification and elimination stages.",
        "Other officially designated voting activities.",
      ]),
      p(
        "Individual competitions may have additional rules concerning eligibility, voting limits, judging criteria, competition stages, pricing and winner determination.",
      ),
      p(
        "Such requirements will be communicated through the relevant competition page, voting interface or official announcement.",
      ),
      p(
        "These rules should be read alongside our [Terms and Conditions](/terms), [Privacy Policy](/privacy) and [Payment Terms and Refund Policy](/payment-terms).",
      ),
    ],
  },
  {
    heading: "Our Commitment to Fair Voting",
    blocks: [
      p(
        "Future Flip Multimedia is committed to maintaining the integrity and credibility of its voting activities.",
      ),
      p("Our voting framework is guided by the following principles:"),
      p(
        "**Transparency:** Voting conditions, applicable charges, competition criteria and relevant restrictions should be communicated clearly.",
      ),
      p(
        "**Fairness:** Contestants should be evaluated according to the same published rules applicable to their respective competition categories.",
      ),
      p(
        "**Accessibility:** Voting opportunities should be reasonably accessible to eligible members of the public, subject to technical, geographical and legal requirements.",
      ),
      p(
        "**Integrity:** Fraudulent, manipulated or artificially generated votes will not be recognised as legitimate expressions of audience support.",
      ),
      p(
        "**Accountability:** Voting activities and competition results may be subject to verification, review and appropriate audit procedures.",
      ),
      p(
        "**Respect:** All participants and supporters are expected to engage responsibly and respect fellow contestants, voters, judges and organisers.",
      ),
    ],
  },
  {
    heading: "Voting Eligibility",
    blocks: [
      p(
        "Voting is open to individuals who satisfy the eligibility requirements of the relevant competition or voting campaign.",
      ),
      p("Depending on the nature of the competition, voters may be required to:"),
      list([
        "Meet the applicable minimum age requirement.",
        "Provide accurate registration or verification information.",
        "Maintain a valid user account, where required.",
        "Verify their email address or telephone number.",
        "Comply with geographical or residency restrictions.",
        "Use an authorised voting channel.",
        "Observe applicable voting limits.",
        "Comply with these Voting Rules and Regulations.",
      ]),
      p(
        "Where parental or legal guardian authorisation is required by law, such authorisation must be obtained before participating in the relevant voting activity.",
      ),
      p(
        "Paid voting is restricted to individuals who are legally permitted to make or authorise the relevant financial transaction.",
      ),
      p(
        "Future Flip Multimedia may request reasonable verification where necessary to establish voting eligibility, prevent fraud or investigate irregularities.",
      ),
    ],
  },
  {
    heading: "Types of Voting",
    blocks: [
      p(
        "Future Flip Multimedia may operate different voting models depending on the objectives and structure of a particular competition.",
      ),
    ],
    subsections: [
      {
        heading: "5.1 Free Voting",
        blocks: [
          p(
            "Free voting allows eligible individuals to support their favourite artists or contestants without making a financial payment.",
          ),
          p("Free voting may be subject to conditions including:"),
          list([
            "A specified number of votes per user.",
            "Daily or periodic voting allowances.",
            "Account or telephone number verification.",
            "Competition-specific voting limits.",
            "Designated voting periods.",
            "Other reasonable eligibility and verification requirements.",
          ]),
          p(
            "Free votes have no monetary value and cannot be exchanged for cash, transferred for financial compensation or redeemed for other products or services.",
          ),
          p(
            "Unused free voting allowances may expire at the end of the applicable voting period unless otherwise stated.",
          ),
        ],
      },
      {
        heading: "5.2 Paid Voting",
        blocks: [
          p(
            "Paid voting allows eligible supporters to voluntarily purchase or submit additional votes in support of their preferred artists or contestants.",
          ),
          p("Where paid voting is available, the applicable voting interface will communicate:"),
          list([
            "The price per vote or voting package.",
            "The number of votes included.",
            "The applicable currency.",
            "Available payment methods.",
            "Relevant voting restrictions.",
            "Any applicable taxes or charges payable through our checkout.",
            "The competition or contestant to which the votes relate.",
          ]),
          p("Paid voting provides an additional means of expressing audience support."),
          p(
            "Purchasing votes does not guarantee that a contestant will qualify, progress, receive an award or win a competition.",
          ),
        ],
      },
      {
        heading: "5.3 Combined Free and Paid Voting",
        blocks: [
          p("Certain competitions may offer both free and paid voting opportunities."),
          p(
            "Where both voting methods are available, their respective contribution to the competition outcome will be determined by the published voting structure.",
          ),
          p(
            "Unless otherwise expressly stated, each valid free vote and each valid paid vote will carry the same voting weight within the same competition category.",
          ),
          p(
            "Any alternative weighting system, voting multiplier or special voting arrangement must be communicated before the relevant voting period begins.",
          ),
        ],
      },
      {
        heading: "5.4 Special Voting Campaigns",
        blocks: [
          p(
            "Future Flip Multimedia may introduce promotional or competition-specific voting arrangements, including:",
          ),
          list([
            "Bonus voting periods.",
            "Promotional voting packages.",
            "Special audience choice categories.",
            "Sponsored voting opportunities.",
            "Limited-time voting campaigns.",
            "Additional free voting allowances.",
            "Competition-specific voting challenges.",
          ]),
          p(
            "The conditions applicable to such arrangements will be communicated through official channels.",
          ),
          p(
            "Promotional arrangements must not retrospectively alter the value of previously submitted votes or unfairly disadvantage contestants contrary to the published competition rules.",
          ),
        ],
      },
    ],
  },
  {
    heading: "How to Cast a Vote",
    blocks: [
      p(
        "To participate in an official voting activity, users should follow the instructions provided through the relevant voting interface.",
      ),
      p("The voting process may involve:"),
      steps([
        "Accessing the official competition or voting page.",
        "Selecting the preferred artist, performer or contestant.",
        "Choosing an available voting option.",
        "Completing any required account or identity verification.",
        "Selecting the number of votes, where applicable.",
        "Completing payment for paid votes.",
        "Reviewing and confirming the voting selection.",
        "Receiving confirmation of successful vote submission or allocation.",
      ]),
      p(
        "Users are responsible for reviewing their selected contestant, voting quantity and applicable charges before confirming a vote.",
      ),
      p(
        "A vote is considered successfully submitted only when it has been received and recorded by the official voting system in accordance with the applicable rules.",
      ),
      p(
        "For paid voting, successful payment alone does not necessarily confirm that votes have been allocated. Payment verification and vote allocation must both be completed.",
      ),
    ],
  },
  {
    heading: "Voting Periods and Deadlines",
    blocks: [
      p("Every competition or voting campaign will operate within a designated voting period."),
      p(
        "The applicable opening and closing dates, times and time zone will be communicated through official competition channels.",
      ),
      p("Votes must be submitted within the applicable voting period."),
      p(
        "Future Flip Multimedia may establish separate voting periods for different competition stages, including:",
      ),
      list([
        "Auditions and preliminary qualification.",
        "Group stages.",
        "Knockout rounds.",
        "Quarter-finals.",
        "Semi-finals.",
        "Grand finales.",
        "Audience choice categories.",
        "Special awards.",
      ]),
      p(
        "Votes submitted before the official opening or after the official closing of a voting period will not ordinarily be counted.",
      ),
      p(
        "Where a payment is initiated before the deadline but remains pending when voting closes, its eligibility will be determined in accordance with the published competition conditions and verified transaction records.",
      ),
      p(
        "If payment is successfully collected but the associated votes cannot lawfully or validly be allocated, the transaction will be reviewed under our [Payment Terms and Refund Policy](/payment-terms).",
      ),
      p(
        "Users are encouraged to submit votes sufficiently in advance of the closing deadline to allow for payment processing and technical verification.",
      ),
    ],
  },
  {
    heading: "Voting Limits and Restrictions",
    blocks: [
      p(
        "Voting limits may vary depending on the competition, voting method and applicable stage.",
      ),
      p("Future Flip Multimedia may establish restrictions based on:"),
      list([
        "Individual user accounts.",
        "Verified telephone numbers.",
        "Verified email addresses.",
        "Voting periods.",
        "Competition categories.",
        "Free voting allowances.",
        "Paid voting quantities.",
        "Transaction or spending limits.",
        "Applicable legal or regulatory requirements.",
      ]),
      p(
        "Where voting limits apply, they will be communicated through the relevant voting interface or competition rules.",
      ),
      p(
        "Multiple paid votes are permitted where expressly supported by the applicable voting structure.",
      ),
      p(
        "However, users must not circumvent established restrictions through multiple accounts, false identities, automated systems, unauthorised payment methods or other deceptive practices.",
      ),
      p(
        "Future Flip Multimedia may introduce proportionate verification or security measures to enforce published voting restrictions.",
      ),
    ],
  },
  {
    heading: "Vote Allocation and Confirmation",
    blocks: [
      p(
        "Valid votes will be allocated to the contestant selected by the voter in accordance with the applicable voting conditions.",
      ),
      p(
        "Votes may be subject to automated or manual verification before being reflected in publicly displayed totals.",
      ),
      p("A voting confirmation may include:"),
      list([
        "The selected contestant.",
        "The number of votes submitted.",
        "The applicable competition or voting category.",
        "The voting date and time.",
        "A transaction or voting reference number.",
        "Payment confirmation, where applicable.",
        "The current voting or transaction status.",
      ]),
      p(
        "Users are encouraged to retain relevant confirmations and transaction references until the competition has concluded and any applicable dispute period has expired.",
      ),
      p(
        "Temporary delays in displaying votes do not necessarily indicate that votes have been lost or rejected.",
      ),
      p(
        "Where a discrepancy occurs, users should contact our official support channels for assistance.",
      ),
    ],
  },
  {
    heading: "Changing, Transferring or Withdrawing Votes",
    blocks: [
      p(
        "Once a vote has been successfully submitted and validly allocated to a contestant, it will ordinarily be considered final.",
      ),
      p("Votes cannot ordinarily be:"),
      list([
        "Transferred to another contestant.",
        "Exchanged for cash.",
        "Sold to another voter.",
        "Reassigned to a different competition.",
        "Withdrawn because a voter changes their preference.",
        "Carried forward to another competition stage unless expressly permitted.",
      ]),
      p(
        "Exceptions may apply where a verified technical error, duplicate transaction, unauthorised payment or administrative mistake has occurred, or where a remedy is required by applicable law.",
      ),
      p(
        "Any correction will be handled in a manner that protects both the affected voter and the integrity of the competition.",
      ),
    ],
  },
  {
    heading: "Paid Voting and Financial Contributions",
    blocks: [
      p(
        "Future Flip Multimedia recognises that supporters may wish to demonstrate their appreciation for artists and creative talent through paid voting.",
      ),
      p(
        "Paid voting is a voluntary purchase of voting participation within the applicable competition.",
      ),
      p("Unless expressly stated otherwise, payments made through paid voting are not:"),
      list([
        "Charitable donations.",
        "Direct personal gifts to contestants.",
        "Investments in artists or their careers.",
        "Loans or financial advances.",
        "Purchases of ownership rights.",
        "Contributions that create an entitlement to future earnings.",
        "Payments that guarantee competition success.",
      ]),
      p(
        "Where a particular campaign includes a direct artist support arrangement, revenue-sharing initiative or designated fundraising component, the relevant terms will explain how the funds are allocated.",
      ),
      p(
        "Future Flip Multimedia does not represent that voting proceeds are transferred directly to an artist unless such an arrangement has been expressly established and communicated.",
      ),
      p(
        "Voters should participate based on their personal preferences and within their financial means.",
      ),
    ],
  },
  {
    heading: "Responsible Voting and Spending",
    blocks: [
      p("Future Flip Multimedia encourages responsible audience participation."),
      p("Supporting an artist should remain an enjoyable and voluntary experience."),
      p("Users are encouraged to:"),
      list([
        "Vote within their personal financial means.",
        "Review all applicable charges before making payments.",
        "Avoid spending money intended for essential personal or household needs.",
        "Obtain appropriate authorisation before using another person's payment method.",
        "Avoid making repeated payments while a previous transaction remains unresolved.",
        "Report suspicious or unauthorised transactions promptly.",
      ]),
      p(
        "Contestants, campaign representatives and supporters must not pressure, intimidate, deceive or exploit individuals into purchasing votes.",
      ),
      p(
        "No contestant or representative may falsely suggest that a voter is personally responsible for an artist's elimination, financial difficulties or competition outcome.",
      ),
      p(
        "Where appropriate, Future Flip Multimedia may introduce spending controls, transaction limits or additional confirmation measures to support responsible participation.",
      ),
      p(
        "Paid voting is not intended to provide voters with financial winnings, monetary returns or a financial stake in competition outcomes.",
      ),
    ],
  },
  {
    heading: "Payment Verification and Failed Transactions",
    blocks: [
      p("Paid votes are subject to successful payment verification."),
      p("A payment may be classified as:"),
      list([
        "Pending.",
        "Processing.",
        "Successful.",
        "Failed.",
        "Cancelled.",
        "Reversed.",
        "Refunded.",
        "Disputed.",
      ]),
      p(
        "Votes associated with pending or unverified transactions may not immediately appear in competition totals.",
      ),
      p(
        "Where a payment fails or is cancelled before completion, the associated votes will not be allocated.",
      ),
      p(
        "Where payment is successfully collected but the corresponding votes are not allocated, Future Flip Multimedia will investigate the transaction and, where appropriate:",
      ),
      list([
        "Complete the correct vote allocation.",
        "Correct the transaction or voting record.",
        "Arrange an eligible refund.",
        "Provide another lawful and appropriate remedy.",
      ]),
      p(
        "Where a transaction is subsequently reversed or confirmed as fraudulent, associated votes may be removed from competition totals following appropriate verification.",
      ),
      p(
        "Users should not repeatedly initiate payments solely because a transaction confirmation has been delayed.",
      ),
      p(
        "Further information concerning payment processing and refunds is available in our [Payment Terms and Refund Policy](/payment-terms).",
      ),
    ],
  },
  {
    heading: "Vote Counting and Verification",
    blocks: [
      p(
        "Future Flip Multimedia will count votes using the official voting records associated with the relevant competition.",
      ),
      p("Vote counting may involve:"),
      list([
        "Automated transaction and vote reconciliation.",
        "Verification of voter eligibility.",
        "Payment confirmation.",
        "Duplicate vote detection.",
        "Voting limit enforcement.",
        "Fraud detection.",
        "Administrative review.",
        "Competition-specific validation procedures.",
        "Independent verification or auditing, where applicable.",
      ]),
      p(
        "Only votes determined to be valid under the applicable competition rules will contribute to official results.",
      ),
      p(
        "Future Flip Multimedia may distinguish between votes received, votes pending verification and votes confirmed as valid.",
      ),
      p(
        "The official verified voting record will take precedence over screenshots, unofficial reports, cached information or temporary public displays, subject to legitimate correction and applicable review procedures.",
      ),
    ],
  },
  {
    heading: "Leaderboards and Live Voting Results",
    blocks: [
      p(
        "Certain competitions may feature public leaderboards, vote counters, rankings, percentages or other indicators of contestant performance.",
      ),
      p(
        "These displays are intended to provide information about competition progress and audience engagement.",
      ),
      p("Public voting displays may be:"),
      list([
        "Updated in real time.",
        "Updated at scheduled intervals.",
        "Subject to verification delays.",
        "Temporarily restricted during result validation.",
        "Adjusted following legitimate administrative corrections.",
        "Hidden during designated competition stages.",
      ]),
      p(
        "Future Flip Multimedia may withhold live voting figures during certain stages where this forms part of the published competition format or is reasonably necessary to protect competition integrity.",
      ),
      p(
        "Displayed rankings are provisional until official results have been verified and announced.",
      ),
      p(
        "A contestant appearing in first position on a public leaderboard is not necessarily the final winner, particularly where judging criteria, additional competition stages or other published evaluation methods apply.",
      ),
    ],
  },
  {
    heading: "Competition Stages and Vote Carryover",
    blocks: [
      p(
        "Competitions may consist of multiple stages, each with its own voting and qualification arrangements.",
      ),
      p("Depending on the published competition structure:"),
      list([
        "Votes may reset at the beginning of a new stage.",
        "Votes may accumulate across multiple stages.",
        "A specified proportion of votes may carry forward.",
        "Audience voting may determine qualification for subsequent rounds.",
        "Professional judging may determine progression independently or alongside audience voting.",
        "Eliminated contestants may cease to be eligible for further voting.",
      ]),
      p(
        "The applicable vote carryover arrangements will be communicated before the relevant voting period begins.",
      ),
      p(
        "Unless expressly stated, voters should not assume that votes submitted during one competition stage will automatically contribute to another stage.",
      ),
    ],
  },
  {
    heading: "Audience Voting and Professional Judging",
    blocks: [
      p(
        "Future Flip Multimedia may operate competitions that combine public participation with professional assessment.",
      ),
      p("Depending on the competition format, results may be determined through:"),
      list([
        "Audience voting alone.",
        "Professional judging alone.",
        "A weighted combination of audience voting and professional judging.",
        "Performance assessments.",
        "Qualification requirements.",
        "Competition-specific evaluation criteria.",
      ]),
      p(
        "Where both audience voting and professional judging contribute to the final outcome, the applicable weighting and assessment criteria will be communicated through official competition rules.",
      ),
      p(
        "A contestant receiving the highest number of audience votes may not necessarily be declared the overall winner where additional judging or qualification criteria apply.",
      ),
      p(
        "Judges, organisers and authorised competition officials must apply the published assessment framework consistently.",
      ),
      p(
        "Voting or judging criteria must not be retrospectively changed merely to favour or disadvantage a particular contestant.",
      ),
    ],
  },
  {
    heading: "Tie-Breaking Procedures",
    blocks: [
      p(
        "Where two or more contestants achieve an equal result, the applicable competition-specific tie-breaking procedure will be used.",
      ),
      p("Tie-breaking methods may include:"),
      list([
        "A designated additional voting round.",
        "Professional judging scores.",
        "Performance-based assessment.",
        "Previously published competition criteria.",
        "A supplementary challenge or performance.",
        "Joint recognition, where appropriate.",
      ]),
      p(
        "The applicable tie-breaking method should be established and communicated before the relevant voting stage begins.",
      ),
      p(
        "Where an unforeseen tie occurs and no procedure has been established, Future Flip Multimedia will adopt a reasonable, transparent and impartial resolution consistent with the original competition objectives and applicable law.",
      ),
      p("Affected contestants will be informed of the relevant procedure."),
    ],
  },
  {
    heading: "Prohibited Voting Activities",
    blocks: [
      p(
        "To protect the credibility of our competitions, the following activities are strictly prohibited:",
      ),
      list([
        "Using bots, scripts or automated voting software.",
        "Creating fraudulent or fictitious user accounts.",
        "Impersonating another individual.",
        "Using stolen or unauthorised payment methods.",
        "Circumventing published voting limits.",
        "Exploiting technical vulnerabilities.",
        "Manipulating voting records or transaction information.",
        "Using unauthorised third-party voting services.",
        "Purchasing artificially generated votes.",
        "Submitting votes through unauthorised voting channels.",
        "Interfering with the operation of the voting system.",
        "Bribing or improperly influencing competition officials.",
        "Intimidating or coercing voters.",
        "Submitting fraudulent payment confirmations.",
        "Deliberately initiating payment reversals to manipulate competition results.",
        "Coordinating deceptive activities intended to artificially influence rankings.",
        "Providing false information during a voting investigation.",
      ]),
      p(
        "Legitimate fan mobilisation, social media promotion, organised community support and voluntary voting campaigns are permitted, provided they comply with these rules.",
      ),
      p(
        "A high volume of genuine support for an artist does not, by itself, constitute voting manipulation.",
      ),
    ],
  },
  {
    heading: "Fraud Detection and Voting Investigations",
    blocks: [
      p(
        "Future Flip Multimedia may employ reasonable technical and administrative measures to identify suspicious voting activities.",
      ),
      p("These measures may involve reviewing:"),
      list([
        "Unusual voting patterns.",
        "Account registration activity.",
        "Transaction histories.",
        "Payment verification records.",
        "Device and network information.",
        "Voting frequency.",
        "Repeated or duplicate submissions.",
        "Evidence of automated activity.",
        "Reports submitted by users or contestants.",
        "Other relevant indicators of potential manipulation.",
      ]),
      p(
        "Suspicious activity may result in temporary restrictions or further verification.",
      ),
      p(
        "A technical fraud indicator alone does not necessarily establish misconduct.",
      ),
      p(
        "Where reasonably practicable, significant decisions affecting legitimate votes or contestant eligibility will be supported by appropriate review and relevant evidence.",
      ),
      p(
        "Future Flip Multimedia may withhold detailed information about its fraud detection mechanisms where disclosure could compromise platform security or facilitate circumvention.",
      ),
      p(
        "Personal information used for fraud prevention and voting verification will be handled in accordance with our [Privacy Policy](/privacy) and applicable law.",
      ),
    ],
  },
  {
    heading: "Invalid Votes and Corrective Measures",
    blocks: [
      p("Votes may be invalidated where reasonable verification establishes that they:"),
      list([
        "Were submitted outside the applicable voting period.",
        "Exceeded published voting restrictions.",
        "Originated from fraudulent accounts.",
        "Were generated through prohibited automation.",
        "Were associated with fraudulent or unauthorised payments.",
        "Resulted from a verified technical duplication.",
        "Were submitted through unauthorised channels.",
        "Otherwise materially violated the applicable voting rules.",
      ]),
      p("Depending on the circumstances, corrective measures may include:"),
      list([
        "Removing invalid votes.",
        "Correcting contestant vote totals.",
        "Restricting voting privileges.",
        "Requiring additional account verification.",
        "Suspending fraudulent accounts.",
        "Reviewing affected competition standings.",
        "Recalculating provisional or final results.",
        "Referring serious unlawful conduct to competent authorities.",
      ]),
      p(
        "Corrective measures will be proportionate to the nature and seriousness of the established violation.",
      ),
      p(
        "Legitimate votes should not be invalidated solely because they were submitted through lawful, coordinated fan support or because a contestant receives an unusually high level of genuine public engagement.",
      ),
    ],
  },
  {
    heading: "Contestant Responsibilities",
    blocks: [
      p(
        "Artists, performers and contestants participating in voting-based competitions are expected to uphold the integrity of the competition.",
      ),
      p(
        "Contestants may actively promote their participation and encourage supporters to vote through legitimate channels.",
      ),
      p("Permitted promotional activities may include:"),
      list([
        "Sharing official voting links.",
        "Promoting participation through social media.",
        "Encouraging fans and communities to vote.",
        "Participating in interviews and promotional campaigns.",
        "Organising lawful fan engagement activities.",
        "Communicating official competition updates.",
      ]),
      p("Contestants must not:"),
      list([
        "Encourage fraudulent or automated voting.",
        "Misrepresent voting prices or conditions.",
        "Provide unofficial payment instructions as though they were authorised by Future Flip Multimedia.",
        "Coerce or intimidate supporters.",
        "Organise deceptive voting schemes.",
        "Bribe judges, organisers or competition officials.",
        "Falsify voting results or payment confirmations.",
        "Knowingly engage unauthorised vote manipulation services.",
        "Make false promises concerning rewards or financial benefits for voters.",
      ]),
      p(
        "Contestants are expected to cooperate with reasonable investigations concerning their participation.",
      ),
      p(
        "A contestant will not automatically be held responsible for independent misconduct by an unrelated supporter where there is no reasonable evidence of the contestant's involvement, authorisation or knowing participation.",
      ),
    ],
  },
  {
    heading: "Disqualification and Contestant Withdrawal",
    blocks: [
      p(
        "Future Flip Multimedia may disqualify a contestant where a material violation of the applicable competition rules has been established.",
      ),
      p("Grounds for disqualification may include:"),
      list([
        "Deliberate voting manipulation.",
        "Material eligibility misrepresentation.",
        "Fraudulent competition participation.",
        "Serious misconduct.",
        "Bribery or improper influence.",
        "Material violations of intellectual property rights.",
        "Other serious breaches of published competition requirements.",
      ]),
      p(
        "Where reasonably practicable, the affected contestant will be informed of the grounds for disqualification and provided with an appropriate opportunity to respond.",
      ),
      p(
        "Contestants may also withdraw voluntarily, subject to applicable participation arrangements.",
      ),
      p(
        "Where a contestant withdraws or is disqualified, the treatment of previously submitted votes will depend on the relevant competition rules, the circumstances of the withdrawal or disqualification, and applicable law.",
      ),
      p("Votes will not automatically be transferred to another contestant."),
      p(
        "Any refund entitlement associated with paid votes will be assessed under our [Payment Terms and Refund Policy](/payment-terms).",
      ),
    ],
  },
  {
    heading: "Technical Interruptions and Voting System Failures",
    blocks: [
      p(
        "Future Flip Multimedia aims to maintain reliable and accessible voting services.",
      ),
      p("However, voting activities may occasionally be affected by:"),
      list([
        "Internet connectivity problems.",
        "Mobile network interruptions.",
        "Payment gateway failures.",
        "Server or infrastructure issues.",
        "Scheduled maintenance.",
        "Unexpected technical errors.",
        "Security incidents.",
        "Circumstances beyond our reasonable control.",
      ]),
      p(
        "Where a material technical issue affects the fairness or accessibility of a competition, Future Flip Multimedia may take appropriate corrective action, including:",
      ),
      list([
        "Temporarily suspending voting.",
        "Extending the voting period.",
        "Restoring verified voting records.",
        "Reconciling affected transactions.",
        "Correcting vote allocation errors.",
        "Reopening an affected voting stage.",
        "Providing an appropriate refund or other remedy.",
        "Repeating a voting stage where necessary to preserve competition integrity.",
      ]),
      p(
        "Any such action should be proportionate, reasonably justified and communicated through official competition channels.",
      ),
      p(
        "Voting extensions or reopening decisions must not be introduced solely to favour a particular contestant.",
      ),
    ],
  },
  {
    heading: "Competition Changes, Suspension and Cancellation",
    blocks: [
      p(
        "Future Flip Multimedia may modify, postpone, suspend or cancel a competition or voting activity where reasonably necessary due to:",
      ),
      list([
        "Material technical failures.",
        "Security concerns.",
        "Established competition manipulation.",
        "Legal or regulatory requirements.",
        "Public safety considerations.",
        "Unavoidable operational circumstances.",
        "Other circumstances that materially prevent fair competition administration.",
      ]),
      p(
        "Where possible, changes will be communicated promptly to affected contestants and voters.",
      ),
      p(
        "Future Flip Multimedia will consider the impact of such changes on previously submitted votes and completed transactions.",
      ),
      p(
        "Where paid voting services cannot be delivered as described, affected users will be entitled to applicable remedies in accordance with our [Payment Terms and Refund Policy](/payment-terms) and relevant consumer protection laws.",
      ),
    ],
  },
  {
    heading: "Official Results and Winner Announcements",
    blocks: [
      p(
        "Official competition results will be announced following the completion of the applicable voting, judging and verification procedures.",
      ),
      p("Results may be published through:"),
      list([
        "The Future Flip Multimedia website and web application.",
        "Official Rap Rampage channels.",
        "Official social media accounts.",
        "Live broadcasts.",
        "Competition events.",
        "Authorised media announcements.",
        "Other designated communication channels.",
      ]),
      p(
        "Only results communicated through authorised channels should be regarded as official.",
      ),
      p(
        "Future Flip Multimedia may delay an announcement where additional verification, transaction reconciliation or investigation is reasonably necessary.",
      ),
      p(
        "Once officially announced, results will be regarded as final, subject to legitimate correction, applicable appeal procedures and any subsequent discovery of material fraud or administrative error.",
      ),
      p(
        "Where a published result requires correction, Future Flip Multimedia will communicate the revised outcome and provide an appropriate explanation, subject to applicable privacy, confidentiality and legal requirements.",
      ),
    ],
  },
  {
    heading: "Prizes, Awards and Recognition",
    blocks: [
      p(
        "Competition prizes, awards, qualification opportunities and other benefits will be governed by the published conditions of the relevant competition.",
      ),
      p("These may include:"),
      list([
        "Cash prizes.",
        "Recording or production opportunities.",
        "Professional mentorship.",
        "Promotional opportunities.",
        "Performance opportunities.",
        "Educational programmes.",
        "Equipment or sponsored products.",
        "Industry exposure.",
        "Certificates, trophies and other forms of recognition.",
      ]),
      p(
        "The availability and nature of any prize must be expressly communicated through official competition materials.",
      ),
      p(
        "Voting for a contestant does not entitle the voter to a share of the contestant's prize, award, earnings or future commercial opportunities.",
      ),
      p(
        "Contestants may be required to satisfy applicable verification and eligibility requirements before receiving prizes.",
      ),
      p(
        "Any changes to advertised prizes will be handled in accordance with the published competition conditions and applicable law.",
      ),
    ],
  },
  {
    heading: "Refunds and Paid Voting Disputes",
    blocks: [
      p(
        "Paid votes that have been successfully purchased, validly allocated and counted in accordance with the applicable competition rules will ordinarily be considered delivered voting services.",
      ),
      p(
        "A change of personal preference, disappointment with competition results or the elimination of a supported contestant does not, by itself, establish an entitlement to a refund.",
      ),
      p("However, refund requests may be considered where:"),
      list([
        "Payment was collected but the purchased votes were not delivered.",
        "A verified duplicate charge occurred.",
        "An incorrect amount was charged.",
        "A transaction was unauthorised.",
        "A technical error prevented the delivery of the voting service.",
        "A competition was cancelled or materially altered in circumstances affecting the purchased service.",
        "A refund is required by applicable law.",
        "Other circumstances establish a legitimate entitlement to a remedy.",
      ]),
      p(
        "Where a refund or payment reversal is approved, associated votes may be adjusted or removed where necessary and consistent with competition integrity.",
      ),
      p(
        "All refund requests will be assessed in accordance with our [Payment Terms and Refund Policy](/payment-terms) and applicable consumer protection requirements.",
      ),
      p(
        "Nothing in these rules excludes statutory cancellation, refund or payment dispute rights.",
      ),
    ],
  },
  {
    heading: "Voting Complaints and Appeals",
    blocks: [
      p(
        "Future Flip Multimedia recognises the importance of providing a fair mechanism for addressing voting-related concerns.",
      ),
      p("Users and contestants may submit complaints concerning:"),
      list([
        "Missing or incorrectly allocated votes.",
        "Failed or duplicate payments.",
        "Incorrect vote totals.",
        "Suspected voting manipulation.",
        "Eligibility decisions.",
        "Contestant disqualification.",
        "Competition administration.",
        "Alleged violations of published voting rules.",
        "Official competition results.",
      ]),
      p(
        "A complaint should include relevant information, where available, such as:",
      ),
      list([
        "The complainant's name and contact details.",
        "The relevant competition and contestant.",
        "The date and time of the incident.",
        "Voting or transaction reference numbers.",
        "Supporting screenshots or documentation.",
        "A clear explanation of the concern.",
      ]),
      p(
        "Competition-specific complaint or appeal deadlines may apply and will be communicated through the relevant competition rules.",
      ),
      p(
        "Such deadlines do not remove any statutory complaint or dispute resolution rights.",
      ),
      p(
        "Future Flip Multimedia will review complaints reasonably and impartially, taking into account available evidence, official voting records and applicable competition requirements.",
      ),
      p(
        "Submitting a complaint does not automatically suspend a competition or invalidate its results.",
      ),
      p(
        "Where a complaint establishes a material error or violation, appropriate corrective measures will be taken.",
      ),
    ],
  },
  {
    heading: "Voting Privacy and Confidentiality",
    blocks: [
      p(
        "Personal information collected during voting activities will be processed in accordance with our [Privacy Policy](/privacy).",
      ),
      p("Information may be collected for purposes including:"),
      list([
        "Voter authentication.",
        "Eligibility verification.",
        "Payment processing.",
        "Vote allocation.",
        "Fraud prevention.",
        "Competition administration.",
        "Audit and reconciliation.",
        "Complaint resolution.",
        "Legal compliance.",
      ]),
      p(
        "Individual voter identities, contact information and payment details will not ordinarily be publicly disclosed as part of competition results.",
      ),
      p(
        "Publicly available information may include aggregate vote totals, percentages, contestant rankings and other competition statistics.",
      ),
      p(
        "Access to identifiable voting records will be restricted to authorised persons and service providers who require such information for legitimate operational, security, financial or legal purposes.",
      ),
    ],
  },
  {
    heading: "Official Voting Channels and Fraud Awareness",
    blocks: [
      p(
        "Users should only submit votes and make voting-related payments through officially authorised Future Flip Multimedia channels.",
      ),
      p(
        "Future Flip Multimedia will identify legitimate voting methods through its website, web application and official communication platforms.",
      ),
      p("Users should exercise caution when encountering:"),
      list([
        "Unofficial voting websites.",
        "Unverified payment links.",
        "Individuals requesting direct transfers to personal accounts.",
        "False promises of discounted or guaranteed votes.",
        "Unauthorised voting agents.",
        "Fraudulent competition announcements.",
        "Requests for passwords, mobile money PINs or authentication codes.",
      ]),
      p(
        "Future Flip Multimedia representatives will not request your banking password, mobile money PIN or one-time authentication code through unofficial communication channels.",
      ),
      p(
        "Suspected impersonation, fraudulent voting links or unauthorised payment requests should be reported promptly.",
      ),
    ],
  },
  {
    heading: "Independence of Sponsors and Competition Partners",
    blocks: [
      p(
        "Future Flip Multimedia may collaborate with sponsors, advertisers, media partners, payment providers and other organisations in connection with its competitions.",
      ),
      p(
        "Such partnerships may support competition production, promotional activities, prizes, audience engagement and operational requirements.",
      ),
      p(
        "Unless expressly provided for within the published competition format, sponsors and commercial partners shall not have authority to manipulate vote totals, alter verified results or improperly influence competition outcomes.",
      ),
      p(
        "Any sponsored voting opportunities, promotional voting arrangements or special awards will be governed by their published conditions.",
      ),
      p(
        "Future Flip Multimedia remains committed to protecting competition integrity regardless of commercial or promotional relationships.",
      ),
    ],
  },
  {
    heading: "Limitation of Responsibility",
    blocks: [
      p(
        "Future Flip Multimedia will take reasonable steps to maintain accurate voting records, secure transactions and fair competition administration.",
      ),
      p("However, to the extent permitted by applicable law, we cannot guarantee:"),
      list([
        "Uninterrupted access to voting services.",
        "Immediate processing of every transaction.",
        "Continuous availability of public leaderboards.",
        "Compatibility with every device or network.",
        "The success of any particular contestant.",
        "The absence of all attempted fraudulent activity.",
      ]),
      p(
        "Future Flip Multimedia will not be responsible for losses arising solely from independent third-party conduct or circumstances beyond its reasonable control, except where responsibility is imposed by law or arises from our own actions or obligations.",
      ),
      p(
        "Nothing in these Voting Rules and Regulations excludes liability or consumer protections that cannot lawfully be excluded.",
      ),
    ],
  },
  {
    heading: "Changes to These Voting Rules and Regulations",
    blocks: [
      p(
        "Future Flip Multimedia may update these Voting Rules and Regulations to reflect changes in competition formats, voting technology, payment arrangements, security requirements or applicable laws.",
      ),
      p(
        "Updated rules will be published through our official platform with a revised last updated date.",
      ),
      p(
        "Material changes affecting an active competition will be communicated appropriately.",
      ),
      p(
        "Changes will not retrospectively alter validly submitted votes, published voting weights or established competition rights unless necessary to address verified fraud, material errors or legal requirements, and only where permitted by applicable law.",
      ),
      p(
        "Users and contestants are encouraged to review the applicable rules before participating in each competition or voting campaign.",
      ),
    ],
  },
  {
    heading: "Governing Law and Applicable Regulations",
    blocks: [
      p(
        "Voting activities conducted through Future Flip Multimedia are subject to the applicable laws and regulatory requirements of the relevant jurisdictions.",
      ),
      p(
        "Participation may be restricted in locations where particular voting arrangements are prohibited or subject to regulatory conditions that have not been satisfied.",
      ),
      p(
        "These Voting Rules and Regulations shall be interpreted consistently with our [Terms and Conditions](/terms) and applicable consumer protection, electronic transaction, payment and competition-related laws.",
      ),
      p(
        "Nothing in these rules prevents users or contestants from exercising their statutory rights or seeking assistance from a competent regulatory authority or court.",
      ),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      p(
        "For voting-related enquiries, technical assistance, transaction concerns, competition complaints or reports of suspected fraudulent activity, please contact us through our official communication channels.",
      ),
      p("**Future Flip Multimedia**"),
      p(
        "**Website:** [https://www.futureflipmultimedia.com](https://www.futureflipmultimedia.com)",
      ),
      p(
        "**Voting and Competition Support:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**Payment and Transaction Enquiries:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**Registered Business Address:** Blackhall Road, Freetown, Sierra Leone",
      ),
      p(
        "At Future Flip Multimedia, every legitimate vote represents an expression of appreciation, encouragement and belief in creative talent. We remain committed to ensuring that every valid vote is respected, every contestant is treated fairly and every competition reflects the integrity of our platform.",
      ),
      p("© Future Flip Multimedia. All rights reserved."),
    ],
  },
];
