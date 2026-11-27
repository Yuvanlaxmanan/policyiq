import os
from docx import Document

sample_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "sample_policies"))
os.makedirs(sample_dir, exist_ok=True)

# 1. HR Policy (TXT)
hr_policy = """# GLOBAL ENTERPRISE HR & ATTENDANCE POLICY (2024 EDITION)

## SECTION 1: WORKING HOURS AND ATTENDANCE
All standard full-time employees are required to complete a minimum core work week of 40 hours. Core collaboration hours are established between 10:00 AM and 4:00 PM in the employee's local time zone. Employees must log their daily attendance via the internal HR portal by 10:15 AM each morning. Unexcused absence exceeding 3 consecutive business days is deemed job abandonment and grounds for immediate termination of employment.

## SECTION 2: ANNUAL LEAVE AND PAID TIME OFF (PTO)
Full-time regular employees accrue 24 days of Paid Time Off (PTO) per calendar year, calculated at the rate of 2.0 days per completed month of service. A maximum of 5 unused PTO days may be carried over into the subsequent calendar year; any remaining excess unused PTO is forfeited on December 31st without financial compensation. Leave requests exceeding 3 consecutive days require formal supervisor approval at least 14 calendar days in advance through the HR self-service portal.

## SECTION 3: SICK LEAVE AND MEDICAL EMERGENCIES
Employees are allocated 10 days of paid sick leave per calendar year. For any medical absence spanning more than 2 consecutive working days, an authorized physician's medical certificate must be submitted to HR within 48 hours of resuming duty. In the event of prolonged illness, employees may apply for Short-Term Disability (STD) after exhausting all accrued sick leave.

## SECTION 4: REMOTE WORK GUIDELINES & FLEXIBILITY
Employees in eligible roles may request a hybrid remote work arrangement (up to 2 days per week from an approved home office location). Remote work is a privilege requiring satisfactory performance reviews and a written Remote Work Agreement countersigned by the Department Head. Employees working remotely must remain reachable via corporate Slack and Microsoft Teams throughout core working hours.
"""

with open(os.path.join(sample_dir, "HR_Leave_and_Remote_Work_Policy_2024.txt"), "w", encoding="utf-8") as f:
    f.write(hr_policy)

# 2. Corporate Travel Policy (DOCX)
doc = Document()
doc.add_heading("CORPORATE TRAVEL AND EXPENSE REIMBURSEMENT POLICY", level=0)

doc.add_heading("Section 1: General Principles & Pre-Approval", level=1)
doc.add_paragraph(
    "All business travel must be justified by demonstrable corporate necessity. Domestic travel requires advance approval "
    "from the employee's direct Director. All international business travel requires dual written authorization from the Vice President "
    "and Chief Financial Officer (CFO) at least 21 days prior to ticketing."
)

doc.add_heading("Section 2: Airline Reservations and Class of Service", level=1)
doc.add_paragraph(
    "Standard coach/economy class is mandatory for all domestic flights and international flights with duration under 7 consecutive hours. "
    "Business class airfare is strictly restricted to non-stop transcontinental or intercontinental flights exceeding 7 hours in flight duration, "
    "subject to prior CFO sign-off."
)

doc.add_heading("Section 3: Hotel Accommodations and Daily Meals (Per Diem)", level=1)
doc.add_paragraph(
    "Lodging costs must not exceed standard corporate partner rates, capped at $250 per night in major metropolitan areas "
    "and $175 per night in secondary markets. A daily meal per diem of $75 is allotted for all business travel days ($20 breakfast, $25 lunch, $30 dinner). "
    "Alcoholic beverages are non-reimbursable under any circumstances unless incurred during authorized client entertainment dinners approved in writing."
)

doc.add_heading("Section 4: Expense Reporting Deadlines", level=1)
doc.add_paragraph(
    "All travel expense claims must be filed through the Concur expense portal within 14 calendar days of returning from travel. "
    "Itemized VAT/GST receipts are mandatory for any expense exceeding $25. Incomplete claims or receipts submitted after 30 days will be rejected."
)

doc.save(os.path.join(sample_dir, "Corporate_Travel_and_Expense_Policy.docx"))

# 3. Security Policy (TXT)
sec_policy = """# INFORMATION SECURITY & DATA GOVERNANCE RULEBOOK

## SECTION 1: ACCESS CONTROL AND PASSWORD REQUIREMENTS
All employee accounts must enforce Multi-Factor Authentication (MFA) via hardware security key or authenticator app. SMS verification is prohibited. Passwords must be at least 16 characters in length, including uppercase letters, numbers, and special symbols, and must be rotated every 90 days. Sharing credentials, even within the same team, is a Level 1 security violation resulting in immediate suspension.

## SECTION 2: DEVICE ENCRYPTION AND BRING-YOUR-OWN-DEVICE (BYOD)
All corporate laptops and mobile devices accessing internal systems must have full-disk encryption enabled (BitLocker on Windows, FileVault on macOS). Personal devices (BYOD) are restricted to viewing corporate email and calendar only via Mobile Device Management (MDM) with remote wipe capability enabled. Connecting unapproved USB thumb drives or external storage media to corporate endpoints is strictly blocked by endpoint security agents.

## SECTION 3: INCIDENT REPORTING PROTOCOL
Any suspected data breach, phishing compromise, lost corporate device, or unauthorized disclosure of customer PII must be reported to security-incident@company.com and the Security Operations Center (SOC) within 60 minutes of detection. Failure to report a known security breach within the mandatory 1-hour window constitutes gross negligence.
"""

with open(os.path.join(sample_dir, "Information_Security_and_Data_Governance.txt"), "w", encoding="utf-8") as f:
    f.write(sec_policy)

print(f"Generated sample policies in {sample_dir}")
