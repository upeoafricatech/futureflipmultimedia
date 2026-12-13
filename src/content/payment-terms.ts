import type { PolicyBlock, PolicySection } from "@/components/public/policy-document";

export const paymentTermsUpdated = "12 December 2026";

const p = (text: string): PolicyBlock => ({ kind: "p", text });
const list = (items: string[]): PolicyBlock => ({ kind: "list", items });

export const paymentTermsSections: PolicySection[] = [
  {
    heading: "Introduction",
    blocks: [
      p(
        "At Future Flip Multimedia, we are committed to providing a secure, transparent and reliable payment experience that supports creative talent, entertainment, professional development and access to meaningful learning opportunities.",
      ),
      p(
        "This Payment Terms and Refund Policy governs all financial transactions conducted through [futureflipmultimedia.com](https://www.futureflipmultimedia.com), our Progressive Web Application (PWA), and other officially authorised Future Flip Multimedia payment channels.",
      ),
      p(
        "This Policy outlines the conditions applicable to purchases, payment processing, transaction verification, cancellations, refunds and financial disputes arising from the use of our services.",
      ),
      p(
        "By initiating or completing a payment through our platform, you agree to the applicable purchase conditions and the provisions of this Policy, subject to your statutory rights.",
      ),
      p(
        "This Policy should be read alongside our [Terms and Conditions](/terms), [Privacy Policy](/privacy), [Voting Rules and Regulations](/vote/rules), and any additional conditions applicable to the service being purchased.",
      ),
    ],
  },
  {
    heading: "Scope of This Policy",
    blocks: [
      p(
        "This Policy applies to financial transactions associated with Future Flip Multimedia services, including:",
      ),
      list([
        "Paid audience voting for artists and contestants.",
        "Rap Rampage and other entertainment competitions.",
        "Skill development and creative learning programmes.",
        "Masterclasses and professional workshops.",
        "Mentorship and training programmes.",
        "Premium entertainment and multimedia content.",
        "Digital products and downloadable resources.",
        "Event registrations and ticket purchases.",
        "Artist support initiatives, where expressly designated.",
        "Subscriptions and membership services, where available.",
        "Other paid services introduced through our platform.",
      ]),
      p(
        "Individual services may have additional purchase, cancellation or refund conditions. These conditions will be communicated before payment confirmation and shall remain subject to applicable consumer protection laws.",
      ),
    ],
  },
  {
    heading: "Pricing and Currency",
    blocks: [
      p(
        "Future Flip Multimedia aims to ensure that pricing information is presented clearly and accurately.",
      ),
      p("Before completing a purchase, users will be provided with relevant information concerning:"),
      list([
        "The product or service being purchased.",
        "The applicable price.",
        "The transaction currency.",
        "The quantity or duration of the service, where applicable.",
        "Applicable taxes and mandatory charges.",
        "Any additional fees charged through our checkout.",
        "Relevant access, cancellation or refund conditions.",
      ]),
      p(
        "Prices may vary depending on the service, competition, programme, geographical location, promotional arrangement or payment method.",
      ),
      p(
        "Unless expressly stated otherwise, prices displayed apply only to the specific product, service or voting package selected.",
      ),
      p(
        "Future Flip Multimedia may revise prices from time to time. Price changes will not ordinarily affect purchases that have already been successfully completed and confirmed.",
      ),
    ],
  },
  {
    heading: "Accepted Payment Methods",
    blocks: [
      p(
        "Future Flip Multimedia may facilitate payments through various authorised payment methods, depending on availability and geographical location.",
      ),
      p("Supported payment methods may include:"),
      list([
        "Mobile money services.",
        "Debit and credit cards.",
        "Bank transfers.",
        "Digital wallets.",
        "Online payment gateways.",
        "Other authorised electronic payment services.",
      ]),
      p(
        "Available payment methods will be displayed during the relevant checkout or payment process.",
      ),
      p(
        "Certain payment methods may be subject to transaction limits, verification requirements, processing times or geographical restrictions imposed by the respective payment service provider.",
      ),
      p(
        "Future Flip Multimedia does not guarantee that every payment method will be available for every transaction or in every country.",
      ),
    ],
  },
  {
    heading: "Payment Authorisation",
    blocks: [
      p("By initiating a payment through our platform, you confirm that:"),
      list([
        "You are legally authorised to make the transaction.",
        "You are the legitimate holder or authorised user of the selected payment method.",
        "The payment information you provide is accurate.",
        "You have reviewed the applicable price and purchase conditions.",
        "You authorise the processing of the specified transaction amount.",
        "Your payment does not violate applicable laws or financial regulations.",
      ]),
      p(
        "Users must not use stolen, compromised, fraudulent or otherwise unauthorised payment methods.",
      ),
      p(
        "Where a payment is made on behalf of another person, the payer must have the necessary authorisation and understand the nature of the service being purchased.",
      ),
      p(
        "Future Flip Multimedia may request reasonable transaction verification where necessary to prevent fraud, resolve discrepancies or comply with applicable legal requirements.",
      ),
    ],
  },
  {
    heading: "Third-Party Payment Processing",
    blocks: [
      p(
        "Payments may be facilitated through independent payment gateways, financial institutions, mobile money operators and other authorised payment service providers.",
      ),
      p(
        "These providers may operate under their own terms, privacy policies, security procedures and transaction requirements.",
      ),
      p(
        "During payment processing, users may be redirected to an authorised payment interface or required to complete additional authentication procedures.",
      ),
      p(
        "Future Flip Multimedia may receive transaction-related information necessary to confirm and administer a purchase, including payment references, transaction amounts, payment status and relevant payer information.",
      ),
      p(
        "The handling of personal and financial information is further explained in our [Privacy Policy](/privacy).",
      ),
      p(
        "Although we work to maintain reliable payment integrations, independent payment providers may experience technical interruptions, processing delays or service restrictions.",
      ),
      p(
        "The use of a third-party payment provider does not remove any responsibility Future Flip Multimedia has under applicable law concerning the services it sells.",
      ),
    ],
  },
  {
    heading: "Transaction Processing and Confirmation",
    blocks: [
      p(
        "A payment is considered successfully completed when the relevant payment provider has confirmed the transaction and the payment has been verified by our systems.",
      ),
      p(
        "Depending on the payment method, a transaction may have one of the following statuses:",
      ),
      list([
        "**Pending:** The transaction has been initiated but has not yet been confirmed.",
        "**Processing:** The transaction is undergoing verification or settlement.",
        "**Successful:** Payment has been received and verified.",
        "**Failed:** The transaction could not be completed.",
        "**Cancelled:** The transaction was discontinued before successful completion.",
        "**Reversed:** A previously processed payment has been reversed.",
        "**Refunded:** An approved amount has been returned to the payer.",
        "**Disputed:** The transaction is subject to investigation or a formal payment dispute.",
      ]),
      p(
        "A payment initiation message, mobile money prompt, bank notification or temporary deduction does not necessarily establish that a purchase has been successfully completed.",
      ),
      p(
        "Users should rely on the official transaction confirmation and relevant service delivery status.",
      ),
      p(
        "Where a payment remains pending, users are encouraged to avoid initiating repeated transactions until the original payment status has been established.",
      ),
    ],
  },
  {
    heading: "Payment Receipts and Transaction Records",
    blocks: [
      p(
        "Following successful payment, Future Flip Multimedia may provide a digital receipt, purchase confirmation or transaction record through the platform, email or another authorised communication channel.",
      ),
      p("Transaction confirmations may include:"),
      list([
        "Transaction reference number.",
        "Product or service purchased.",
        "Payment amount and currency.",
        "Date and time of payment.",
        "Payment method.",
        "Transaction status.",
        "Applicable order or registration details.",
        "Voting quantity and contestant information, where applicable.",
      ]),
      p(
        "Users are encouraged to retain payment confirmations for future reference, particularly where a transaction relates to an active competition, educational programme or scheduled event.",
      ),
      p(
        "Transaction records may be retained by Future Flip Multimedia for accounting, reconciliation, customer support, fraud prevention, dispute resolution and legal compliance purposes.",
      ),
    ],
  },
  {
    heading: "Payment Security and Fraud Prevention",
    blocks: [
      p(
        "Future Flip Multimedia is committed to protecting users against fraudulent transactions, unauthorised payments and financial misuse.",
      ),
      p("We may implement reasonable security measures, including:"),
      list([
        "Transaction verification.",
        "Payment reconciliation.",
        "Account authentication.",
        "Suspicious transaction monitoring.",
        "Duplicate payment detection.",
        "Transaction and spending limits.",
        "Additional identity verification where appropriate.",
        "Automated and manual fraud prevention procedures.",
      ]),
      p(
        "Transactions may be temporarily restricted or delayed where there are reasonable grounds to suspect fraud, unauthorised activity or material inconsistencies.",
      ),
      p(
        "Users must never disclose their banking passwords, mobile money PINs, card security codes or one-time authentication codes to individuals claiming to represent Future Flip Multimedia.",
      ),
      p(
        "Sensitive payment credentials should only be entered through legitimate, secure and authorised payment interfaces.",
      ),
      p(
        "Suspected fraudulent transactions should be reported promptly to both Future Flip Multimedia and the relevant payment service provider.",
      ),
    ],
  },
  {
    heading: "Paid Voting Transactions",
    subsections: [
      {
        heading: "10.1 Nature of Paid Voting",
        blocks: [
          p(
            "Future Flip Multimedia may offer paid voting opportunities that allow supporters to voluntarily purchase votes for their favourite artists, performers or contestants.",
          ),
          p(
            "Paid voting may be available alongside free voting or as part of a separately designated voting category.",
          ),
          p(
            "The applicable voting price, number of votes, selected contestant and relevant competition conditions will be communicated before payment confirmation.",
          ),
          p(
            "Purchasing votes constitutes payment for participation in the applicable voting service.",
          ),
          p(
            "It does not constitute an investment, financial stake, loan or entitlement to future earnings.",
          ),
          p(
            "Unless expressly stated, paid voting proceeds should not be understood as direct financial contributions or charitable donations to the selected artist.",
          ),
        ],
      },
      {
        heading: "10.2 Vote Allocation",
        blocks: [
          p(
            "Purchased votes will be allocated in accordance with the applicable competition rules following successful payment verification.",
          ),
          p(
            "Users are responsible for confirming their selected contestant and voting quantity before completing a transaction.",
          ),
          p(
            "Future Flip Multimedia will take reasonable steps to ensure that successfully purchased votes are accurately recorded and allocated.",
          ),
          p(
            "Where payment is received but the corresponding votes are not delivered, the transaction will be investigated and an appropriate remedy provided.",
          ),
        ],
      },
      {
        heading: "10.3 Finality of Successfully Allocated Votes",
        blocks: [
          p(
            "Once purchased votes have been successfully delivered and validly allocated, the voting service will ordinarily be considered fulfilled.",
          ),
          p("A refund will not ordinarily be granted solely because:"),
          list([
            "The voter changes their preferred contestant.",
            "The supported contestant is eliminated.",
            "The contestant does not win the competition.",
            "The voter disagrees with a legitimate competition outcome.",
            "The voter subsequently decides that they purchased more votes than intended, despite having correctly authorised the transaction.",
          ]),
          p(
            "This provision does not exclude refunds arising from verified errors, unauthorised payments, service failures or applicable statutory rights.",
          ),
        ],
      },
      {
        heading: "10.4 Competition Deadlines",
        blocks: [
          p(
            "Paid voting transactions are subject to the opening and closing times of the relevant competition.",
          ),
          p(
            "Users should allow sufficient time for payment processing and vote verification before voting closes.",
          ),
          p(
            "Where payment has been successfully collected but the votes cannot be validly allocated due to the closure of a voting period, the transaction will be reviewed.",
          ),
          p(
            "Where the purchased voting service cannot be delivered, an appropriate refund or other lawful remedy will be provided.",
          ),
        ],
      },
      {
        heading: "10.5 Invalidated Votes",
        blocks: [
          p(
            "Votes associated with fraudulent transactions, unauthorised payments, prohibited voting activities or verified technical duplication may be invalidated in accordance with our [Voting Rules and Regulations](/vote/rules).",
          ),
          p(
            "Any associated refund entitlement will be determined according to the circumstances, the nature of the violation and applicable law.",
          ),
          p(
            "Legitimate payments must not be automatically forfeited solely because a transaction or voting activity has been flagged for investigation.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Skill Development and Learning Programme Payments",
    subsections: [
      {
        heading: "11.1 Programme Fees",
        blocks: [
          p(
            "Future Flip Multimedia may charge fees for structured learning programmes, creative development initiatives, professional training and other educational services.",
          ),
          p("Programme fees may cover:"),
          list([
            "Access to instructional content.",
            "Live or recorded learning sessions.",
            "Practical exercises and assignments.",
            "Learning materials and digital resources.",
            "Instructor-led training.",
            "Assessments and feedback.",
            "Mentorship sessions.",
            "Certificates or completion recognition, where included.",
            "Other expressly advertised programme benefits.",
          ]),
          p(
            "The specific services included in a programme fee will be communicated before enrolment.",
          ),
          p(
            "Additional materials, equipment, software subscriptions or external services that are not included in the programme fee should be identified where reasonably foreseeable.",
          ),
        ],
      },
      {
        heading: "11.2 Enrolment Confirmation",
        blocks: [
          p(
            "Enrolment in a paid programme will ordinarily be confirmed once the applicable payment has been successfully verified and any additional registration requirements have been satisfied.",
          ),
          p(
            "Certain programmes may have limited capacity, eligibility requirements or scheduled commencement dates.",
          ),
          p(
            "Where payment is accepted but enrolment cannot be completed due to unavailable capacity or an administrative error, affected users will be offered an appropriate alternative or refund.",
          ),
        ],
      },
      {
        heading: "11.3 Access to Learning Materials",
        blocks: [
          p(
            "Access to paid learning materials may be provided immediately following payment confirmation or on a designated programme commencement date.",
          ),
          p(
            "The duration and conditions of access will depend on the programme purchased.",
          ),
          p(
            "Unless expressly stated, purchasing a learning programme does not automatically provide permanent or lifetime access to all associated materials.",
          ),
          p(
            "Any applicable access period, expiry date or material restriction will be communicated before purchase.",
          ),
        ],
      },
      {
        heading: "11.4 Instalment Payments",
        blocks: [
          p("Where instalment payment arrangements are available, users will be informed of:"),
          list([
            "The total programme cost.",
            "The initial payment requirement.",
            "Subsequent payment amounts.",
            "Applicable payment deadlines.",
            "Any additional charges.",
            "The consequences of missed payments.",
            "Relevant cancellation and refund conditions.",
          ]),
          p(
            "Failure to complete an agreed instalment payment may result in temporary restrictions on future programme access, subject to reasonable notice, applicable contractual conditions and consumer protection requirements.",
          ),
          p(
            "Any restrictions will be proportionate and will not remove rights that users are legally entitled to retain.",
          ),
        ],
      },
      {
        heading: "11.5 Learning Outcomes",
        blocks: [
          p(
            "Programme fees are paid in exchange for the educational services and resources described at the time of enrolment.",
          ),
          p(
            "Payment does not guarantee employment, professional certification, business success, artistic recognition, income generation or any particular personal outcome unless expressly included as a contractual commitment.",
          ),
          p(
            "Future Flip Multimedia remains responsible for delivering paid educational services as described and with the standard of care required by applicable law.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Masterclasses, Workshops and Mentorship Sessions",
    subsections: [
      {
        heading: "12.1 Masterclass Registration",
        blocks: [
          p(
            "Future Flip Multimedia may offer paid masterclasses, workshops, seminars and mentorship sessions delivered by artists, industry professionals, instructors and other qualified contributors.",
          ),
          p("These sessions may be conducted:"),
          list([
            "Online through live virtual sessions.",
            "Through pre-recorded educational content.",
            "In person at designated venues.",
            "Through hybrid learning arrangements.",
            "Through individual or group mentorship sessions.",
          ]),
          p(
            "Applicable fees, session dates, delivery formats, access conditions and included benefits will be communicated before registration.",
          ),
        ],
      },
      {
        heading: "12.2 Reservation of Places",
        blocks: [
          p(
            "Where a masterclass or workshop has limited availability, successful payment may be required to reserve a participant's place.",
          ),
          p(
            "An incomplete or pending payment does not necessarily guarantee a reservation.",
          ),
          p(
            "Where a participant's payment has been accepted but a place cannot be provided, Future Flip Multimedia will offer an appropriate remedy.",
          ),
        ],
      },
      {
        heading: "12.3 Participant Cancellations",
        blocks: [
          p(
            "Participants who wish to cancel their registration should notify Future Flip Multimedia through an authorised support channel as soon as reasonably possible.",
          ),
          p("Refund eligibility may depend on:"),
          list([
            "The notice provided before the scheduled session.",
            "The cancellation conditions communicated during registration.",
            "Whether educational materials have already been delivered.",
            "Whether the participant has accessed recorded content.",
            "Whether a reserved place can reasonably be reassigned.",
            "Costs already reasonably incurred in providing the service.",
            "Applicable statutory cancellation rights.",
          ]),
          p(
            "Any cancellation charges must be lawful, reasonable and consistent with the conditions disclosed before purchase.",
          ),
        ],
      },
      {
        heading: "12.4 Failure to Attend",
        blocks: [
          p(
            "Where a participant fails to attend a scheduled masterclass, workshop or mentorship session without prior cancellation, a refund will not ordinarily be available if the service was delivered as advertised and the applicable booking conditions clearly disclosed this restriction.",
          ),
          p(
            "Where available, Future Flip Multimedia may offer access to a recording, an alternative session or another suitable arrangement.",
          ),
          p(
            "Such alternatives are not guaranteed unless included in the original purchase conditions.",
          ),
          p(
            "Exceptional circumstances and applicable statutory rights will be considered where relevant.",
          ),
        ],
      },
      {
        heading: "12.5 Rescheduling and Instructor Changes",
        blocks: [
          p(
            "Future Flip Multimedia may occasionally need to reschedule a session or replace an instructor due to illness, availability, technical difficulties or other reasonable circumstances.",
          ),
          p(
            "Affected participants will be informed of material changes as soon as reasonably practicable.",
          ),
          p(
            "Where a change materially affects the nature, timing or value of the purchased service, participants may be offered:",
          ),
          list([
            "Attendance at the rescheduled session.",
            "Transfer to a comparable programme.",
            "An appropriate service credit, with the participant's agreement.",
            "A full or partial refund, where applicable.",
          ]),
          p(
            "A service credit will not be imposed as a substitute for a monetary refund where the participant is legally entitled to receive one.",
          ),
        ],
      },
    ],
  },
  {
    heading: "Digital Content and Downloadable Products",
    blocks: [
      p("Future Flip Multimedia may offer paid digital products, including:"),
      list([
        "Educational resources.",
        "E-books and guides.",
        "Recorded masterclasses.",
        "Music and multimedia productions.",
        "Creative templates.",
        "Instructional materials.",
        "Exclusive interviews and performances.",
        "Other downloadable or digitally accessible content.",
      ]),
      p(
        "Digital products may be delivered through direct download, account-based access, streaming or another authorised delivery mechanism.",
      ),
      p(
        "The applicable access conditions and usage rights will be communicated before purchase.",
      ),
      p(
        "Where digital content has been successfully delivered and conforms to its description, refunds based solely on a change of preference may be restricted, subject to applicable law.",
      ),
      p(
        "Where statutory cancellation rights may be affected by immediate digital delivery, Future Flip Multimedia will obtain any express consent and acknowledgement required by law before commencing delivery.",
      ),
      p(
        "Nothing in this section excludes remedies for defective, inaccessible, incorrectly described or undelivered digital content.",
      ),
    ],
  },
  {
    heading: "Premium Entertainment and Streaming Services",
    blocks: [
      p(
        "Future Flip Multimedia may introduce paid entertainment services, including premium multimedia content, exclusive performances, live streams and other restricted-access experiences.",
      ),
      p(
        "Payment grants access to the purchased service under the conditions communicated at the time of purchase.",
      ),
      p("Access may be subject to:"),
      list([
        "A specified viewing or listening period.",
        "Device or geographical restrictions.",
        "Content licensing requirements.",
        "Scheduled broadcast times.",
        "Account verification.",
        "Technical compatibility.",
        "Other disclosed service conditions.",
      ]),
      p(
        "Users are responsible for maintaining reasonable internet connectivity and compatible devices.",
      ),
      p(
        "Where a material platform-related failure prevents access to a purchased entertainment service, Future Flip Multimedia will assess the circumstances and provide an appropriate remedy.",
      ),
    ],
  },
  {
    heading: "Event Tickets and Registrations",
    blocks: [
      p(
        "Where Future Flip Multimedia offers paid registration for physical or virtual entertainment events, applicable ticketing conditions will be communicated before purchase.",
      ),
      p("These may include:"),
      list([
        "Event dates and times.",
        "Venue or online access arrangements.",
        "Admission requirements.",
        "Age restrictions.",
        "Ticket categories.",
        "Transferability conditions.",
        "Cancellation and refund arrangements.",
        "Other relevant attendance requirements.",
      ]),
      p(
        "Tickets or registrations may be subject to availability and successful payment verification.",
      ),
      p(
        "Where an event is cancelled by Future Flip Multimedia, affected ticket holders will be entitled to an appropriate refund for the undelivered service, subject to applicable law.",
      ),
      p(
        "Where an event is materially rescheduled, affected users will be informed of available alternatives and applicable refund options.",
      ),
      p(
        "Travel, accommodation and other independently arranged expenses are not ordinarily included in ticket refunds unless expressly agreed or recoverable under applicable law.",
      ),
    ],
  },
  {
    heading: "Subscriptions and Recurring Payments",
    blocks: [
      p(
        "Where Future Flip Multimedia introduces subscription-based services, users will be provided with clear information concerning:",
      ),
      list([
        "Subscription fees.",
        "Billing frequency.",
        "Included services and benefits.",
        "Subscription duration.",
        "Renewal arrangements.",
        "Cancellation procedures.",
        "Applicable trial periods.",
        "Any minimum commitment period.",
      ]),
      p(
        "Recurring payments will only be initiated where the user has provided the necessary authorisation.",
      ),
      p("Users will be informed where a subscription renews automatically."),
      p(
        "Where required by law, renewal reminders and advance notice of material pricing changes will be provided.",
      ),
      p(
        "Users may cancel future subscription renewals through available account management features or authorised support channels.",
      ),
      p(
        "Cancellation will ordinarily prevent future renewal charges, while access may continue until the end of the current paid billing period.",
      ),
      p(
        "Refunds for unused subscription periods will be assessed according to the applicable subscription conditions and statutory rights.",
      ),
      p(
        "Future Flip Multimedia will not convert a free trial into a paid subscription without the necessary authorisation and disclosures.",
      ),
    ],
  },
  {
    heading: "Promotional Pricing, Discounts and Vouchers",
    blocks: [
      p(
        "Future Flip Multimedia may offer promotional pricing, discount codes, sponsored access, vouchers and other special purchase arrangements.",
      ),
      p("Promotional offers may be subject to:"),
      list([
        "Defined validity periods.",
        "Eligibility requirements.",
        "Usage limits.",
        "Specific products or services.",
        "Geographical restrictions.",
        "Availability limitations.",
        "Other expressly communicated conditions.",
      ]),
      p(
        "Promotional offers cannot ordinarily be exchanged for cash or combined with other discounts unless expressly permitted.",
      ),
      p(
        "Where a purchase has been completed using a discount or promotional code, any eligible refund will ordinarily be calculated using the amount actually paid, rather than the original undiscounted price.",
      ),
      p(
        "Future Flip Multimedia may withdraw or correct promotional offers that are fraudulent, unlawfully obtained or affected by a material pricing error.",
      ),
      p(
        "Confirmed purchases will be handled in accordance with applicable contractual and consumer protection requirements.",
      ),
    ],
  },
  {
    heading: "Artist Support and Designated Financial Contributions",
    blocks: [
      p(
        "Future Flip Multimedia may introduce initiatives that allow audiences to provide direct financial support to artists, creators or specific creative projects.",
      ),
      p(
        "Where such initiatives are available, they will be clearly distinguished from ordinary paid voting and other commercial purchases.",
      ),
      p("Relevant information may include:"),
      list([
        "The intended recipient or beneficiary.",
        "The purpose of the contribution.",
        "Applicable platform or processing fees.",
        "The allocation of contributed funds.",
        "Payment distribution arrangements.",
        "Relevant eligibility requirements.",
        "Applicable refund conditions.",
      ]),
      p(
        "A payment will not be represented as a direct artist contribution unless the relevant financial arrangement has been established and accurately disclosed.",
      ),
      p(
        "Contributions do not create ownership rights, investment interests or entitlements to future artist earnings unless governed by a separate lawful agreement.",
      ),
      p(
        "Future Flip Multimedia will not represent contributions as tax-deductible charitable donations unless the relevant legal requirements have been satisfied.",
      ),
    ],
  },
  {
    heading: "Taxes, Transaction Charges and Currency Conversion",
    blocks: [
      p(
        "Prices may include or exclude applicable taxes depending on the service, jurisdiction and pricing arrangements.",
      ),
      p(
        "Any taxes and mandatory charges payable through Future Flip Multimedia will be disclosed as required before payment confirmation.",
      ),
      p(
        "Independent payment providers, banks, mobile money operators or card issuers may impose additional charges, including:",
      ),
      list([
        "Transaction processing fees.",
        "Mobile money charges.",
        "International payment fees.",
        "Foreign currency conversion charges.",
        "Bank service charges.",
      ]),
      p(
        "Where such charges are imposed independently of Future Flip Multimedia, they may not be reflected in the amount received by us.",
      ),
      p(
        "Users completing transactions in a currency different from that of their payment account may be subject to exchange rates determined by their payment provider.",
      ),
      p(
        "Refund amounts may differ in the user's local currency due to exchange rate fluctuations or independent financial institution charges.",
      ),
      p(
        "This does not affect any entitlement to reimbursement required by applicable law.",
      ),
    ],
  },
  {
    heading: "Failed, Pending and Incomplete Payments",
    blocks: [
      p("A payment may fail or remain incomplete for various reasons, including:"),
      list([
        "Insufficient available funds.",
        "Incorrect payment information.",
        "Payment authorisation failure.",
        "Mobile money processing interruptions.",
        "Bank or payment provider restrictions.",
        "Network connectivity problems.",
        "Technical errors.",
        "Transaction security checks.",
        "Expired payment requests.",
      ]),
      p(
        "Where a payment has failed and no funds have been successfully collected, the associated purchase will ordinarily remain incomplete.",
      ),
      p(
        "Where funds appear to have been deducted but the platform has not confirmed the purchase, users should retain the relevant payment reference and contact our support team.",
      ),
      p(
        "Future Flip Multimedia will take reasonable steps to reconcile the transaction with the relevant payment provider.",
      ),
      p(
        "Depending on the outcome, the transaction may be confirmed, the purchased service delivered, or an appropriate reversal or refund arranged.",
      ),
      p(
        "Users should avoid submitting repeated payments while the original transaction remains unresolved.",
      ),
    ],
  },
  {
    heading: "Duplicate and Incorrect Payments",
    blocks: [
      p(
        "Future Flip Multimedia recognises that duplicate or incorrect payments may occasionally occur as a result of technical errors, repeated payment attempts or processing irregularities.",
      ),
      p("Users may request a transaction review where:"),
      list([
        "The same purchase was charged more than once.",
        "An incorrect amount was collected.",
        "A payment was associated with the wrong order due to a verified system error.",
        "Multiple transactions were processed for a single intended purchase.",
        "A payment was successfully collected without corresponding service delivery.",
      ]),
      p(
        "Where a duplicate or incorrect charge is established, Future Flip Multimedia will arrange an appropriate correction or refund.",
      ),
      p(
        "Multiple separately authorised purchases are not automatically considered duplicate transactions simply because they relate to the same artist, competition, programme or service.",
      ),
      p(
        "Each request will be assessed using available transaction records and relevant supporting information.",
      ),
    ],
  },
  {
    heading: "General Refund Principles",
    blocks: [
      p(
        "Future Flip Multimedia aims to administer refunds fairly, transparently and consistently.",
      ),
      p("Refund eligibility will depend on:"),
      list([
        "The nature of the purchased service.",
        "Whether the service has been delivered.",
        "The applicable purchase conditions.",
        "The reason for the refund request.",
        "Whether a technical or administrative error occurred.",
        "Whether the transaction was authorised.",
        "The extent to which the service has been used.",
        "Applicable consumer protection laws.",
      ]),
      p(
        "A refund may be provided in full or in part, depending on the circumstances and the user's legal entitlement.",
      ),
      p(
        "Where a service has been partially delivered, any reduction in the refundable amount must be lawful, reasonable and proportionate to the value of the service already provided.",
      ),
      p(
        "Nothing in this Policy establishes a blanket prohibition against refunds or limits rights that cannot lawfully be excluded.",
      ),
    ],
  },
  {
    heading: "Circumstances Eligible for Refund Consideration",
    blocks: [
      p("A refund may be available where:"),
      list([
        "Payment was successfully collected but the purchased service was not delivered.",
        "A verified duplicate payment occurred.",
        "An incorrect amount was charged.",
        "A transaction was unauthorised or fraudulent.",
        "Purchased votes could not be validly allocated.",
        "A paid programme was cancelled by Future Flip Multimedia.",
        "A masterclass or workshop was materially changed and no acceptable alternative was available.",
        "Purchased digital content was defective or inaccessible due to a platform-related issue.",
        "A service materially differed from its advertised description.",
        "A technical error prevented the delivery of a purchased service.",
        "A valid statutory cancellation right was exercised.",
        "Another contractual or legal entitlement to a refund has been established.",
      ]),
      p(
        "Refund requests will be assessed individually, taking into account the available evidence and applicable legal obligations.",
      ),
    ],
  },
  {
    heading: "Circumstances Where Refunds May Be Restricted",
    blocks: [
      p(
        "Subject to applicable law and the purchase conditions disclosed before payment, refunds will not ordinarily be available solely because:",
      ),
      list([
        "A user changes their personal preference after receiving a conforming service.",
        "Successfully allocated votes did not produce the desired competition outcome.",
        "A supported artist was legitimately eliminated.",
        "A participant voluntarily abandons a programme after receiving the purchased services.",
        "A participant fails to attend a scheduled session that was delivered as advertised.",
        "A user no longer wishes to access correctly delivered digital content.",
        "A user experiences device incompatibility despite clearly disclosed technical requirements.",
        "A user fails to meet properly disclosed participation requirements.",
        "A promotional offer expires without being used, where the applicable conditions lawfully provide for expiry.",
      ]),
      p(
        "These restrictions do not apply where Future Flip Multimedia has failed to fulfil its contractual obligations or where a refund or other remedy is required by law.",
      ),
    ],
  },
  {
    heading: "Service Cancellation by Future Flip Multimedia",
    blocks: [
      p(
        "Future Flip Multimedia may occasionally need to cancel a paid service, programme, event or competition due to operational, technical, regulatory or other reasonable circumstances.",
      ),
      p(
        "Where cancellation prevents the delivery of a purchased service, affected users will be informed as soon as reasonably practicable.",
      ),
      p("Depending on the circumstances, affected users may be offered:"),
      list([
        "A full refund for an undelivered service.",
        "A proportionate refund for an undelivered portion of a service.",
        "Transfer to an alternative programme.",
        "Rescheduled access.",
        "An equivalent replacement service.",
        "A voluntary service credit.",
      ]),
      p(
        "Where users are legally entitled to a monetary refund, acceptance of an alternative service or credit will remain voluntary.",
      ),
      p(
        "Future Flip Multimedia will not require users to accept an unsuitable replacement service in place of a refund to which they are entitled.",
      ),
    ],
  },
  {
    heading: "Statutory Cancellation and Consumer Rights",
    blocks: [
      p(
        "Depending on your jurisdiction and the nature of your purchase, you may have statutory rights to cancel a transaction within a specified period or obtain a refund where a service has not been delivered as agreed.",
      ),
      p(
        "Certain digital services, scheduled events, immediately delivered content and fully performed services may be subject to specific cancellation rules or lawful exceptions.",
      ),
      p(
        "Where applicable law requires express consent before commencing a service during a statutory cancellation period, Future Flip Multimedia will obtain the necessary consent.",
      ),
      p(
        "Where the immediate delivery of digital content may result in the loss of a statutory cancellation right, any legally required acknowledgement will be obtained before delivery begins.",
      ),
      p(
        "No provision of this Policy shall override mandatory consumer protection rights.",
      ),
      p(
        "Where applicable law provides greater protection than the conditions stated in this Policy, the applicable legal requirements shall prevail.",
      ),
    ],
  },
  {
    heading: "How to Request a Refund",
    blocks: [
      p(
        "Users seeking a refund should submit a request through an available platform support feature or an officially designated Future Flip Multimedia communication channel.",
      ),
      p("To assist with the investigation, users should provide relevant information, including:"),
      list([
        "Full name.",
        "Registered email address or telephone number, where applicable.",
        "Transaction reference number.",
        "Date and approximate time of payment.",
        "Amount and currency paid.",
        "Payment method.",
        "Product, programme or service purchased.",
        "Relevant contestant or competition details, where applicable.",
        "Reason for requesting a refund.",
        "Supporting documentation or screenshots, where available.",
      ]),
      p(
        "Users should not include banking passwords, mobile money PINs, full card credentials or one-time authentication codes in refund requests.",
      ),
      p(
        "Future Flip Multimedia may request additional information reasonably necessary to verify the transaction and establish the appropriate resolution.",
      ),
    ],
  },
  {
    heading: "Refund Request Timeframes",
    blocks: [
      p(
        "Users are encouraged to report transaction discrepancies, failed service delivery and refund-related concerns as soon as reasonably possible.",
      ),
      p(
        "Prompt reporting allows Future Flip Multimedia to investigate transactions efficiently and preserve relevant payment and service records.",
      ),
      p(
        "Certain services may have specific cancellation or complaint deadlines communicated before purchase.",
      ),
      p(
        "Competition-related payment disputes should, where reasonably possible, be reported before the relevant competition results are finalised.",
      ),
      p(
        "However, internal reporting deadlines do not extinguish statutory refund, cancellation or payment dispute rights.",
      ),
      p(
        "Requests submitted after an internal deadline will still be considered where required by applicable law or justified by the circumstances.",
      ),
    ],
  },
  {
    heading: "Refund Review and Approval",
    blocks: [
      p("Upon receiving a refund request, Future Flip Multimedia may undertake a review involving:"),
      list([
        "Verification of the original transaction.",
        "Confirmation of payment settlement.",
        "Review of the purchased service.",
        "Assessment of service delivery records.",
        "Examination of voting records, where applicable.",
        "Review of relevant purchase conditions.",
        "Communication with payment service providers.",
        "Assessment of applicable legal obligations.",
        "Investigation of suspected errors or fraudulent activity.",
      ]),
      p(
        "Refund decisions will be based on relevant evidence and applicable conditions.",
      ),
      p(
        "Where a request is declined, Future Flip Multimedia will provide an appropriate explanation, subject to security, confidentiality and legal considerations.",
      ),
      p(
        "Users may request further clarification or review where they believe relevant information has not been considered.",
      ),
    ],
  },
  {
    heading: "Refund Methods and Processing Times",
    blocks: [
      p(
        "Approved refunds will ordinarily be returned through the original payment method, where technically possible and legally appropriate.",
      ),
      p("Depending on the transaction, refunds may be processed through:"),
      list([
        "The original mobile money account.",
        "The original debit or credit card.",
        "The original digital wallet.",
        "The originating bank account.",
        "Another verified and authorised payment arrangement.",
      ]),
      p(
        "Refunds will not ordinarily be redirected to unrelated third-party accounts.",
      ),
      p(
        "Where the original payment method is unavailable, an alternative refund arrangement may be established following appropriate verification.",
      ),
      p(
        "Future Flip Multimedia will initiate approved refunds without undue delay and within applicable statutory timeframes.",
      ),
      p(
        "The time required for refunded funds to appear in the user's account may depend on the payment provider, financial institution, transaction type and settlement arrangements.",
      ),
      p(
        "Where available, estimated processing times will be communicated to the user.",
      ),
      p(
        "A refund confirmation does not necessarily mean that the receiving financial institution has already credited the funds.",
      ),
    ],
  },
  {
    heading: "Refund Amounts and Processing Charges",
    blocks: [
      p(
        "Refund amounts will ordinarily be based on the amount actually paid for the relevant product or service.",
      ),
      p(
        "Where a full refund is legally required, Future Flip Multimedia will not impose administrative or processing deductions that would unlawfully reduce the refundable amount.",
      ),
      p("Where partial refunds or cancellation charges are permitted, any deductions must be:"),
      list([
        "Consistent with the applicable purchase conditions.",
        "Clearly disclosed where required.",
        "Reasonable and proportionate.",
        "Supported by the relevant circumstances.",
        "Permitted under applicable law.",
      ]),
      p(
        "Charges independently imposed by financial institutions or payment providers may be subject to their own reimbursement arrangements.",
      ),
      p("Future Flip Multimedia will not impose undisclosed refund processing fees."),
    ],
  },
  {
    heading: "Refunds Affecting Competition Votes",
    blocks: [
      p(
        "Where a refund, payment reversal or chargeback relates to purchased competition votes, Future Flip Multimedia may need to adjust the corresponding voting records.",
      ),
      p("Depending on the circumstances, this may involve:"),
      list([
        "Removing votes associated with a refunded transaction.",
        "Correcting duplicate vote allocations.",
        "Recalculating provisional vote totals.",
        "Reviewing affected contestant rankings.",
        "Correcting official competition records where materially necessary.",
      ]),
      p(
        "Such adjustments will be carried out in accordance with our [Voting Rules and Regulations](/vote/rules).",
      ),
      p(
        "Future Flip Multimedia will take reasonable steps to ensure that refund-related adjustments do not create opportunities for deliberate voting manipulation.",
      ),
      p(
        "Legitimate refund requests will not automatically be treated as fraudulent activity.",
      ),
      p(
        "Where competition results have already been finalised, any necessary correction will be assessed in accordance with the applicable competition rules, the seriousness of the discrepancy and relevant legal obligations.",
      ),
    ],
  },
  {
    heading: "Chargebacks and Payment Disputes",
    blocks: [
      p(
        "Users may have the right to dispute transactions through their bank, card issuer, mobile money operator or other payment service provider.",
      ),
      p(
        "Where appropriate, users are encouraged to contact Future Flip Multimedia first so that transaction issues can be investigated and resolved directly.",
      ),
      p(
        "However, this does not restrict a user's right to initiate a legitimate payment dispute through an authorised financial institution.",
      ),
      p(
        "Where a chargeback or payment dispute is initiated, Future Flip Multimedia may provide relevant transaction and service delivery information to the payment provider.",
      ),
      p("This may include:"),
      list([
        "Payment confirmation records.",
        "Purchase authorisation information.",
        "Service delivery records.",
        "Voting allocation records.",
        "Relevant communications.",
        "Applicable purchase conditions.",
        "Other information reasonably necessary to resolve the dispute.",
      ]),
      p(
        "Where payment is reversed, access to the corresponding unpaid service may be restricted or associated votes adjusted, subject to applicable law and the circumstances of the dispute.",
      ),
      p(
        "Deliberately initiating a false chargeback after knowingly receiving a purchased service may constitute fraudulent conduct.",
      ),
      p(
        "Future Flip Multimedia reserves the right to take proportionate action in response to established payment fraud.",
      ),
    ],
  },
  {
    heading: "Unauthorised Transactions",
    blocks: [
      p(
        "If you believe that a payment has been made without your knowledge or authorisation, you should promptly contact:",
      ),
      list([
        "Your bank, card issuer or payment service provider.",
        "Future Flip Multimedia through an official support channel.",
      ]),
      p(
        "You may also need to secure your account, update authentication credentials or restrict the affected payment method.",
      ),
      p(
        "Future Flip Multimedia will cooperate with reasonable investigations concerning unauthorised transactions.",
      ),
      p(
        "Where appropriate, affected services or voting records may be temporarily restricted while the transaction is investigated.",
      ),
      p(
        "Responsibility for unauthorised transactions and applicable reimbursement rights will be determined in accordance with relevant payment regulations, consumer protection laws and the circumstances of the transaction.",
      ),
    ],
  },
  {
    heading: "Financial Records and Data Protection",
    blocks: [
      p(
        "Future Flip Multimedia may retain transaction-related information for legitimate purposes, including:",
      ),
      list([
        "Payment verification.",
        "Financial accounting.",
        "Tax and regulatory compliance.",
        "Transaction reconciliation.",
        "Fraud prevention.",
        "Competition auditing.",
        "Refund administration.",
        "Customer support.",
        "Dispute resolution.",
        "Establishing or defending legal claims.",
      ]),
      p(
        "Transaction records may need to be retained after a user account has been closed or a service has been completed.",
      ),
      p(
        "Personal information associated with payments will be processed in accordance with our [Privacy Policy](/privacy) and applicable data protection requirements.",
      ),
      p(
        "Access to financial and transaction-related records will be restricted to authorised persons and service providers who require such information for legitimate purposes.",
      ),
    ],
  },
  {
    heading: "Responsible Spending and Financial Awareness",
    blocks: [
      p(
        "Future Flip Multimedia encourages users to make informed and responsible purchasing decisions.",
      ),
      p(
        "Entertainment participation, paid voting and educational purchases should remain voluntary and appropriate to an individual's financial circumstances.",
      ),
      p("Users are encouraged to:"),
      list([
        "Review prices and purchase conditions before confirming payment.",
        "Avoid spending beyond their financial means.",
        "Monitor their transaction history.",
        "Protect their payment credentials.",
        "Avoid unnecessary repeated transactions.",
        "Report suspicious financial activity.",
        "Obtain appropriate authorisation before using another person's payment method.",
      ]),
      p(
        "Future Flip Multimedia does not encourage users to incur financial hardship in support of an artist, contestant or entertainment initiative.",
      ),
      p(
        "No artist, contestant, instructor or platform representative may mislead or improperly pressure users into making payments.",
      ),
      p(
        "Where appropriate, transaction limits and additional confirmation measures may be introduced to promote responsible financial participation.",
      ),
    ],
  },
  {
    heading: "Payments Involving Minors",
    blocks: [
      p(
        "Certain paid services may be restricted according to applicable age requirements.",
      ),
      p(
        "Individuals who have not reached the applicable age of legal majority must obtain parental or legal guardian authorisation where required.",
      ),
      p(
        "Parents and legal guardians are encouraged to supervise the financial activities of minors using the platform.",
      ),
      p(
        "Future Flip Multimedia may request reasonable age or payment authorisation verification where necessary.",
      ),
      p(
        "Requests involving payments made by minors without the required authorisation will be assessed according to the circumstances and applicable law.",
      ),
      p(
        "Nothing in this section removes legal protections available to children, young users, parents or guardians.",
      ),
    ],
  },
  {
    heading: "Official Payment Channels",
    blocks: [
      p(
        "Users should only make payments through channels expressly authorised by Future Flip Multimedia.",
      ),
      p(
        "Official payment instructions will be communicated through our website, web application or other verified communication channels.",
      ),
      p("Users should exercise caution when encountering:"),
      list([
        "Unverified payment links.",
        "Unofficial voting websites.",
        "Requests to transfer money to personal accounts.",
        "Individuals offering guaranteed competition results.",
        "Unauthorised discounted voting packages.",
        "Fraudulent programme registration forms.",
        "Requests for sensitive banking credentials.",
        "Individuals impersonating Future Flip Multimedia representatives.",
      ]),
      p(
        "Future Flip Multimedia will investigate reports of suspected impersonation and fraudulent payment requests where reasonably possible.",
      ),
      p(
        "Payments made through unauthorised channels may not be recognised as valid purchases unless their legitimacy can be established.",
      ),
      p(
        "This does not exclude responsibility where a loss arises from our own legally actionable conduct.",
      ),
    ],
  },
  {
    heading: "Circumstances Beyond Reasonable Control",
    blocks: [
      p(
        "Payment processing and service delivery may occasionally be affected by circumstances beyond the reasonable control of Future Flip Multimedia.",
      ),
      p("These may include:"),
      list([
        "Widespread telecommunications failures.",
        "Payment provider outages.",
        "Major infrastructure disruptions.",
        "Natural disasters.",
        "Public emergencies.",
        "Government restrictions.",
        "Unavoidable security incidents.",
        "Other extraordinary circumstances.",
      ]),
      p(
        "Where such circumstances affect a purchased service, Future Flip Multimedia will take reasonable steps to minimise disruption, communicate relevant updates and provide appropriate alternatives or remedies.",
      ),
      p(
        "Circumstances beyond our reasonable control do not automatically remove refund obligations or other consumer rights arising from an undelivered service.",
      ),
    ],
  },
  {
    heading: "Complaints and Dispute Resolution",
    blocks: [
      p(
        "Future Flip Multimedia is committed to addressing payment-related complaints fairly and responsibly.",
      ),
      p("Users may submit complaints concerning:"),
      list([
        "Failed or incomplete payments.",
        "Missing purchased votes.",
        "Duplicate transactions.",
        "Incorrect charges.",
        "Refund decisions.",
        "Unauthorised payments.",
        "Programme cancellations.",
        "Subscription billing.",
        "Undelivered digital products.",
        "Other financial or service delivery concerns.",
      ]),
      p(
        "We will seek to investigate and resolve complaints within applicable legal timeframes.",
      ),
      p(
        "Where a matter cannot be resolved through our internal procedures, users may pursue available remedies through payment service providers, consumer protection authorities, recognised dispute resolution bodies or competent courts.",
      ),
      p("Nothing in this Policy prevents users from exercising their statutory rights."),
    ],
  },
  {
    heading: "Changes to This Payment Terms and Refund Policy",
    blocks: [
      p("Future Flip Multimedia may update this Policy to reflect changes in:"),
      list([
        "Available payment methods.",
        "Financial service providers.",
        "Platform functionality.",
        "Competition arrangements.",
        "Educational services.",
        "Commercial practices.",
        "Security requirements.",
        "Applicable laws and regulations.",
      ]),
      p(
        "Updated versions will be published through our official platform with a revised last updated date.",
      ),
      p(
        "Material changes will be communicated where appropriate or legally required.",
      ),
      p(
        "Changes will not retrospectively remove refund entitlements, alter completed transactions or reduce existing contractual rights unless permitted by applicable law.",
      ),
      p(
        "Users are encouraged to review the applicable payment conditions before completing each purchase.",
      ),
    ],
  },
  {
    heading: "Governing Law and Consumer Protection",
    blocks: [
      p(
        "This Payment Terms and Refund Policy shall be interpreted in accordance with our [Terms and Conditions](/terms) and the applicable laws governing Future Flip Multimedia's operations.",
      ),
      p(
        "Where users are entitled to mandatory consumer protections under the laws of their jurisdiction, those protections shall remain applicable.",
      ),
      p(
        "If any provision of this Policy is determined to be unlawful or unenforceable, the remaining provisions shall continue to apply to the extent legally permitted.",
      ),
      p(
        "Nothing in this Policy excludes liability, refund obligations, cancellation rights or other legal protections that cannot lawfully be excluded.",
      ),
    ],
  },
  {
    heading: "Contact Us",
    blocks: [
      p(
        "For payment assistance, refund requests, transaction verification, financial complaints or enquiries concerning this Policy, please contact us through our official communication channels.",
      ),
      p("**Future Flip Multimedia**"),
      p(
        "**Website:** [https://www.futureflipmultimedia.com](https://www.futureflipmultimedia.com)",
      ),
      p(
        "**General Support:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**Payments and Refund Enquiries:** [support@futureflipmultimedia.com](mailto:support@futureflipmultimedia.com)",
      ),
      p(
        "**Registered Business Address:** Blackhall Road, Freetown, Sierra Leone",
      ),
      p(
        "When contacting us regarding a transaction, please include the relevant payment reference and sufficient information to assist with verification.",
      ),
      p(
        "At Future Flip Multimedia, every transaction represents a relationship built on trust. Whether you are supporting your favourite artist, investing in your creative development or accessing an entertainment experience, we remain committed to providing a payment environment founded on transparency, accountability, security and respect for your rights.",
      ),
      p("© Future Flip Multimedia. All rights reserved."),
    ],
  },
];
