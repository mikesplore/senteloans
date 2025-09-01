### **Product Requirements Document: Sente Loans**

**Version:** 1.0   
**Date:** October 26, 2023   
**Author:** David Okwii, with strategic guidance from a Senior PM (FANG background)   
**Status:** Draft for Review

### 1\. Introduction & Strategic Overview

**1.1. Product Vision** To become the most trusted and efficient digital backbone for Saccos and Credit Cooperatives in Uganda, empowering them to provide seamless financial services, drive member growth, and foster economic resilience in their communities.

**1.2. Problem Statement** Ugandan Saccos currently rely on cumbersome, often manual or legacy systems (like spreadsheets and paper files) to manage members, loans, and savings. This leads to:

* **Operational Inefficiency:** High administrative overhead, slow loan processing, and error-prone record keeping.  
* **Poor Member Experience:** Delays in accessing statements, applying for loans, and updating information.  
* **Limited Data Insights:** Inability to leverage member data for risk assessment, product personalization, and strategic decision-making.  
* **Compliance Risks:** Difficulty in maintaining accurate audit trails and generating necessary reports for regulatory bodies like UGAFODE/MIC.

**1.3. Target Audience (Personas)**

1. **Samuel, the SACCO Manager (Primary User):** Tech-comfortable, concerned with portfolio health, operational efficiency, and regulatory compliance. His goal is to grow the SACCO securely.  
2. **Annet, the Loan Officer (Power User):** Manages client relationships. Needs quick access to client data, a smooth application process, and tools for collections. Often on the move.  
3. **David, the SACCO Member (End-User):** A farmer/teacher/small business owner. Uses a smartphone. Wants a transparent, fast way to save, check balances, and apply for loans without unnecessary trips to the SACCO office.  
4. **Grace, the Treasurer/Auditor (Occasional User):** Needs robust, clear, and downloadable reports for reconciliation, financial reporting, and audits.

### 2\. Goals & Objectives (OKRs \- Objectives and Key Results)

* **Objective 1:** Dramatically improve operational efficiency for SACCOs.  
  * **KR1:** Reduce average loan application processing time from 7 days to 48 hours within 6 months of launch.  
  * **KR2:** Reduce data entry errors in member records by 95% year-over-year.  
* **Objective 2:** Enhance the financial member experience.  
  * **KR1:** Achieve a member satisfaction (CSAT) score of over 4.5/5 on ease of use.  
  * **KR2:** Have 60% of eligible members initiate a loan application through the portal within the first year.  
* **Objective 3:** Ensure system reliability and security.  
  * **KR1:** Maintain 99.9% system uptime.  
  * **KR2:** Achieve 100% compliance with Ugandan data protection and financial regulations.

### 3\. User Stories & Feature Requirements (Prioritized \- MoSCoW Method)

#### **Epic 1: Member Management & Onboarding (Must Have)**

* **US1.1:** As a Loan Officer, I want to register a new member with their core biodata (name, phone, NIN), so that we can quickly onboard them and assign a unique member ID.  
  * **Fields:** Client Full Names, Phone Number (Primary Identifier), Email Address, National ID Number (NIN), Status (Active, Dormant, Closed), KYC Status (Pending, Verified, Rejected).  
* **US1.2:** As a Manager, I want to view and filter all members based on status, KYC status, or loan officer, so that I can manage the portfolio effectively.  
* **US1.3:** As a Member (David), I want to complete my KYC profile by uploading photos of my ID and other documents through my phone, so that my application can be verified faster.

#### **Epic 2: Loan Lifecycle Management (Must Have)**

* **US2.1:** As a Loan Officer (Annet), I want to create a new loan application for a member, selecting from pre-configured loan products, so I can start the approval process.  
  * **Fields:** Application ID, Member Name (auto-linked), Loan Product (dropdown), Requested Amount, Tenure (months), Purpose.  
* **US2.2:** As a Manager (Samuel), I want to see a dashboard of all loans with their status (Applied, Approved, Disbursed, Rejected, Closed, Defaulted), outstanding principal, and overdue days for risk management.  
* **US2.3:** As a System, I must automatically calculate interest (e.g., reducing balance) and generate a repayment schedule upon loan approval.  
* **US2.4:** As a Treasurer (Grace), I want to record a loan repayment (via cash, bank, or mobile money) against a specific loan, which updates the member's balance and transaction history.  
* **US2.5:** As a Member (David), I want to see a list of all my loans, their current status, next payment due date, and outstanding balance.

#### **Epic 3: Savings & Shares Management (Must Have)**

* **US3.1:** As the System, I must create a default savings account for every new member upon registration.  
* **US3.2:** As a Member, I want to see my savings account summary, including available balance, and a history of all deposits and withdrawals.  
  * **Fields:** Account Number, Saving Product, Type (e.g., Voluntary, Fixed), Balance (Available, Reserved, Total), Status.  
* **US3.3:** As a Manager, I want to manage member shares, including assigning shares from savings, tracking share value, and calculating dividends.  
  * **Fields:** Share Name, Number of Shares, Value per Share, Total Value, Profit Allocation.

#### **Epic 4: Transactions & Reporting (Must Have)**

* **US4.1:** As a Teller, I want to initiate a new transaction (deposit/withdrawal) for a member's savings or share account quickly.  
  * **Flow:** Select Account Type \-\> Select Member Account \-\> Select Transaction Type \-\> Enter Amount \-\> Select Mode (Cash, Mobile Money, Bank Transfer) \-\> Confirm.  
* **US4.2:** As a Member or Manager, I want to generate a statement of account for any date range and download it as a PDF for my records or for audit purposes.  
* **US4.3:** As a Manager, I want to view a dashboard with key metrics: Total Members, Total Savings Portfolio, Total Loan Portfolio, Non-Performing Loans (NPL) Ratio, Monthly Collection Efficiency.

#### **Epic 5: Enhanced Member Profile (Should Have)**

* **US5.1:** As a Member, I want to securely update my contact information, residence, and link my mobile money/bank details for disbursements and repayments.  
  * **Sections:**  
    * **Residence:** House Number, Village/City, District, Region.  
    * **Income Source:** Employment (Company, Monthly Income) **or** Business (Business Name, TIN, License No.).  
    * **Payout Accounts:** Mobile Money (Provider, Phone Number) **and/or** Bank (Bank Name, Account Number, Branch).  
* **US5.2:** As a Loan Officer, I want to view a member's complete profile, including income details and linked accounts, to make a better-informed lending decision.

### 4\. UX & Design Considerations (Ugandan Context)

* **Mobile-First Design:** The *member portal* must be optimized for low-cost Android smartphones and variable network speeds (2G/3G). The admin portal can be desktop-focused.  
* **USSD Integration (Could Have):** For members without smartphones, consider a USSD code (\*e.g., *245*50\#) to check balances and mini-statements. This is a key strategic differentiator.  
* **Language:** Support English and Luganda (or other local languages) in the member-facing interface.  
* **Data Sensitivity:** Clearly communicate how member data is used and stored. Design permission levels for officers (e.g., a loan officer can't approve their own loan).

### 5\. Non-Functional Requirements

* **Security:** All passwords must be hashed. Data encrypted in transit (HTTPS). Role-Based Access Control (RBAC) is mandatory.  
* **Performance:** Critical pages (login, dashboard) should load in \<3 seconds on a typical Ugandan mobile connection.  
* **Scalability:** The architecture should support a SACCO with 10 members scaling to 10,000+ members without a complete redesign.  
* **Compliance:** The system must be able to generate reports required by the Ugandan Cooperatives Society and other financial regulators.

### 6\. Out-of-Scope (For V1)

* **Full-Featured Mobile App:** Start with a responsive web app. A native mobile app can be a V2 goal.  
* **Integrated Payment Gateway:** Initial versions will record transactions manually. Integration with MTN Mobile Money API or Airtel Money API is a critical "Should Have" for V1.1.  
* **Complex Accounting:** This is a management system, not a full replacement for accounting software like QuickBooks, though it should export data to them.  
* **Automated Credit Scoring:** Initially, loan decisions will be manual. An algorithm-based scoring system is a great future enhancement.

### 7\. Success Metrics

* **Activation:** % of registered members who complete their full KYC profile.  
* **Adoption:** Daily Active Users (DAU) among SACCO staff. Number of loan applications processed through the system per week.  
* **Retention:** Member churn rate.  
* **Task Success:** Time for a loan officer to process a repayment.

---

### **Next Steps & Recommendations**

1. **Prototype & Validate:** Create wireframes for the key flows (member registration, loan application, repayment) and show them to real SACCO managers and officers in Uganda. Their feedback is gold.  
2. **Technical Architecture:** Decide on the tech stack. Given the context, a robust backend (e.g., Python/Django, Node.js, Java/Spring) with a React frontend is a strong choice for scalability.  
3. **Phased Rollout (MVP):** Build the "Must Haves" first. Your initial sketch is a great MVP blueprint. Launch with one or two pilot Saccos, iron out the kinks, and then scale.  
4. **Monetization Strategy:** Consider a SaaS model: a monthly subscription fee based on the number of active members (e.g., UGX 500 per member per month) or a small fee per loan transaction processed.

This PRD provides a strategic foundation. It's focused, user-centric, and built for the specific Ugandan market. Well done on identifying this crucial problem space. I'm excited to see Sente Loan come to life.  
