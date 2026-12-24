import json
from pathlib import Path
from datetime import date

P = Path("content/daily.json")
d = json.loads(P.read_text(encoding="utf-8"))

vocab = [
("Abundant","Available in large quantity","The bank has abundant funds."),
("Accurate","Correct and exact","Accurate records are important."),
("Acquire","To obtain","She wants to acquire new skills."),
("Adequate","Enough for a purpose","The account has adequate funds."),
("Annual","Happening once every year","The bank published its annual report."),
("Assist","To help","The officer will assist the customer."),
("Authority","Power or right to decide","The authority issued a notice."),
("Benefit","An advantage","The scheme provides a benefit."),
("Capacity","Ability to do something","The bank increased its lending capacity."),
("Cease","To stop","The service will cease tomorrow."),
("Commence","To begin","The examination will commence soon."),
("Compulsory","Required by rules","Identity proof is compulsory."),
("Conclude","To finish or decide","The meeting will conclude today."),
("Conduct","To organise or carry out","The bank will conduct an audit."),
("Confirm","To establish as true","Please confirm the transaction."),
("Consequent","Happening as a result","The delay had consequent effects."),
("Decline","To decrease or refuse","Prices may decline."),
("Deduct","To subtract","The bank may deduct a fee."),
("Deficit","A shortage","The budget shows a deficit."),
("Deposit","Money placed in an account","She made a cash deposit."),
("Eligible","Meeting required conditions","Eligible applicants can apply."),
("Ensure","To make certain","Ensure that the form is complete."),
("Establish","To set up","The company will establish a branch."),
("Exceed","To go beyond a limit","Do not exceed the limit."),
("Expand","To increase in size","The bank plans to expand services."),
("Frequent","Happening often","Frequent practice improves accuracy."),
("Generate","To produce","The account can generate interest."),
("Implement","To put a plan into action","The bank will implement the policy."),
("Income","Money received","Salary is a common source of income."),
("Indicate","To show or point out","The statement indicates the balance."),
("Initial","Happening at the beginning","The initial payment is small."),
("Maintain","To keep in good condition","Maintain your account records."),
("Mandatory","Required","KYC is mandatory in applicable cases."),
("Mature","To reach the due date","The deposit will mature next year."),
("Obtain","To get","Obtain a receipt after payment."),
("Omit","To leave out","Do not omit required details."),
("Pending","Not yet completed","The application is pending."),
("Periodic","Occurring at intervals","The bank conducts periodic reviews."),
("Policy","A plan or set of rules","Read the bank's policy carefully."),
("Precise","Exact and clear","Give a precise answer."),
("Procedure","An established way of doing something","Follow the correct procedure."),
("Prohibit","To officially forbid","Rules prohibit certain transactions."),
("Require","To need","The form may require a signature."),
("Retain","To keep","Retain the payment receipt."),
("Revenue","Income received by an organisation","The company reported higher revenue."),
("Secure","Safe or protected","Use a secure password."),
("Significant","Important or noticeable","There was a significant change."),
("Sufficient","As much as needed","Keep sufficient balance."),
("Transfer","To move from one place/account to another","Transfer the amount carefully."),
("Verify","To check correctness","Verify the account details."),
("Withdraw","To take money out","He went to withdraw cash."),
("Accumulate","To collect over time","Savings accumulate gradually."),
("Amend","To make a change","The rules were amended."),
("Assess","To evaluate","The examiner will assess the answers."),
("Authorize","To give official permission","Only authorised staff can approve it."),
("Collateral","Asset pledged for a loan","The loan required collateral."),
("Comply","To follow a rule","Banks must comply with regulations."),
("Credible","Trustworthy","Use credible information sources."),
("Disburse","To pay out money","The bank will disburse the loan."),
("Expenditure","Money spent","Control unnecessary expenditure."),
("Incentive","Something that encourages action","The scheme offers an incentive."),
("Liability","A financial obligation","A loan is a liability."),
("Liquidity","Availability of cash or easily usable funds","Liquidity is important for banks."),
("Merger","Combining two organisations","The merger created a larger bank."),
("Nominal","Very small or stated value","A nominal fee may apply."),
("Prudent","Careful and sensible","Prudent saving is useful."),
("Remittance","Money sent to someone","The family received a remittance."),
("Solvent","Able to meet financial obligations","A solvent bank can meet its obligations."),
("Transaction","An act of buying, selling or transferring","The transaction was recorded."),
("Viable","Capable of working successfully","The proposal appears viable.")
]

assert len(vocab) == 70

lessons = [
{
"id":"lesson-reasoning-number-series","subject":"Reasoning","topic":"Number series","level":"Beginner",
"explanation":"A number series is a sequence arranged by a rule. Compare consecutive numbers to find the pattern. First check addition or subtraction, then multiplication or division. If differences change, compare the differences again.",
"prerequisites":["Basic addition","Basic subtraction","Multiplication tables"],
"formulas":["Common difference = Later term − Earlier term","Next term = Current term + Common difference"],
"examples":["4, 7, 10, 13: add 3 each time, so next is 16.","20, 18, 16, 14: subtract 2 each time, so next is 12."],
"keyPoints":["Write the differences below the series.","Check whether the same operation repeats.","Do not guess before checking the pattern."],
"shortcuts":["Check differences first.","For multiplication patterns, divide consecutive terms."],
"commonMistakes":["Assuming every series uses addition.","Ignoring a changing difference."]
},
{
"id":"lesson-english-sva","subject":"English","topic":"Subject-verb agreement","level":"Beginner",
"explanation":"A verb must agree with its subject. In the simple present tense, he, she and it generally take a verb ending in s or es. I, you, we and they generally use the base verb. Example: She works; they work.",
"prerequisites":["Recognising subjects","Basic verbs","Singular and plural nouns"],
"formulas":["He/She/It + verb-s/es: She reads.","I/You/We/They + base verb: They read."],
"examples":["He goes to college.","They go to college.","The officer checks the form."],
"keyPoints":["Find the subject before choosing the verb.","A singular subject generally takes a singular verb.","A plural subject generally takes a plural verb."],
"shortcuts":["Replace the subject with he or they to test the verb."],
"commonMistakes":["Writing 'She go'.","Choosing a verb based on the nearest noun instead of the actual subject."]
},
{
"id":"lesson-banking-basics","subject":"Banking Awareness & GA","topic":"Banking basics","level":"Beginner",
"explanation":"A bank is a financial institution that accepts deposits and provides services such as lending, payments and money transfers. Deposits are recorded in customer accounts. Banks must follow applicable regulations and protect customer information.",
"prerequisites":["Understanding money","Basic addition and subtraction"],
"formulas":["Simple interest = (Principal × Rate × Time) / 100"],
"examples":["If a customer deposits money into a savings account, the bank records the deposit in that account.","A loan is money borrowed and must be repaid according to agreed terms."],
"keyPoints":["Deposits are money received by a bank.","Loans are credit provided to borrowers.","Banks facilitate payments and financial transactions."],
"shortcuts":["Remember the three basic functions: deposits, lending and payments."],
"commonMistakes":["Thinking every bank account has identical features.","Confusing a deposit with a loan."]
},
{
"id":"lesson-mental-maths-addition","subject":"Mental Maths","topic":"Addition and subtraction","level":"Beginner",
"explanation":"Mental addition and subtraction can be made easier by splitting numbers into tens and ones. Add or subtract the tens first, then the remaining units. Check the result using the reverse operation.",
"prerequisites":["Place value","Basic addition tables"],
"formulas":["a + b = b + a","a − b = a + (−b)","Check subtraction: Difference + Subtracted number = Original number"],
"examples":["38 + 24 = 38 + 20 + 4 = 62.","75 − 28 = 75 − 20 − 8 = 47."],
"keyPoints":["Keep track of place value.","Estimate to check whether the answer is reasonable.","Use addition to check subtraction."],
"shortcuts":["Add 9 by adding 10 and subtracting 1.","Subtract 19 by subtracting 20 and adding 1."],
"commonMistakes":["Forgetting to carry tens.","Subtracting the smaller digit from the larger digit without considering place value."]
},
{
"id":"lesson-fractions-equivalent","subject":"Fractions","topic":"Equivalent fractions","level":"Beginner",
"explanation":"Equivalent fractions have the same value even when their numerators and denominators differ. Multiply or divide both numerator and denominator by the same non-zero number to create an equivalent fraction.",
"prerequisites":["Meaning of fractions","Numerator and denominator","Multiplication"],
"formulas":["a/b = (a × k)/(b × k), where k is non-zero","Simplify by dividing numerator and denominator by a common factor."],
"examples":["1/2 = 2/4 because both numerator and denominator are multiplied by 2.","6/8 = 3/4 because both parts are divided by 2."],
"keyPoints":["Multiply or divide both parts by the same number.","The denominator cannot be zero.","Equivalent fractions represent the same quantity."],
"shortcuts":["Look for a common factor to simplify."],
"commonMistakes":["Changing only the numerator.","Changing only the denominator."]
},
{
"id":"lesson-quant-number-system","subject":"Quantitative Aptitude","topic":"Number system","level":"Beginner",
"explanation":"Numbers can be classified as natural numbers, whole numbers, integers and rational numbers. Natural numbers begin at 1. Whole numbers include 0. Integers include negative numbers, zero and positive numbers. Rational numbers can be written as a/b where b is not zero.",
"prerequisites":["Counting","Basic arithmetic"],
"formulas":["Even number: divisible by 2","Odd number: not divisible by 2","Rational number = a/b, b ≠ 0"],
"examples":["5 is a natural number and an integer.","0 is a whole number and an integer.","-3 is an integer.","3/4 is a rational number."],
"keyPoints":["Zero is a whole number.","Negative numbers are integers.","Every integer is rational because it can be written over 1."],
"shortcuts":["A number ending in 0, 2, 4, 6 or 8 is even."],
"commonMistakes":["Calling negative numbers natural numbers.","Forgetting that zero is a whole number."]
}
]

# Original practice questions: (subject, topic, level, question, options, answer index, explanation)
raw = [
("Quantitative Aptitude","Number system","Beginner","Which of these is an even number?",["17","21","28","35"],2,"28 is divisible by 2."),
("Quantitative Aptitude","Basic calculations","Beginner","Calculate 125 + 75.",["180","190","200","210"],2,"125 + 75 = 200."),
("Quantitative Aptitude","Basic calculations","Beginner","Calculate 90 − 37.",["43","53","57","63"],1,"90 − 30 = 60; 60 − 7 = 53."),
("Quantitative Aptitude","Percentages","Beginner","What is 25% of 200?",["25","40","50","75"],2,"25% is one-quarter. 200 ÷ 4 = 50."),
("Quantitative Aptitude","Percentages","Beginner","What is 5% of 300?",["10","15","20","25"],1,"10% of 300 is 30; half of 30 is 15."),
("Quantitative Aptitude","Ratio and proportion","Beginner","Simplify the ratio 6:9.",["1:2","2:3","3:2","3:4"],1,"Divide both terms by 3 to get 2:3."),
("Reasoning","Number series","Beginner","Find the next number: 7, 11, 15, 19, ?",["21","22","23","24"],2,"Add 4 each time. 19 + 4 = 23."),
("Reasoning","Number series","Beginner","Find the next number: 2, 4, 8, 16, ?",["20","24","30","32"],3,"Each term is multiplied by 2."),
("Reasoning","Analogy","Beginner","Book is to reading as fork is to:",["Writing","Eating","Sleeping","Walking"],1,"A book is used for reading; a fork is used for eating."),
("Reasoning","Classification","Beginner","Choose the odd one out.",["Apple","Mango","Banana","Carrot"],3,"Carrot is generally classified as a vegetable; the others are fruits."),
("Reasoning","Direction sense","Beginner","A person faces north and turns right. Which direction is faced?",["West","South","East","North"],2,"A right turn from north points east."),
("Reasoning","Alphabet series","Beginner","Which letter comes next: A, C, E, G, ?",["H","I","J","K"],1,"The series skips one letter each time."),
("English","Articles","Beginner","Choose the correct article: He ate ___ apple.",["a","an","the","no article"],1,"Use 'an' before a vowel sound. Apple begins with a vowel sound."),
("English","Parts of speech","Beginner","In 'The clever student answered', which word is the adjective?",["The","clever","student","answered"],1,"Clever describes the noun student."),
("English","Tenses","Beginner","Choose the correct sentence.",["She is read.","She reading.","She is reading.","She are reading."],2,"Present continuous uses is/am/are + verb-ing."),
("English","Prepositions","Beginner","The book is ___ the table.",["on","at","by","from"],0,"'On' indicates that the book is resting on the table."),
("English","Vocabulary","Beginner","Choose the synonym of 'rapid'.",["Slow","Fast","Weak","Late"],1,"Rapid means fast or quick."),
("English","Subject-verb agreement","Beginner","Each student ___ a notebook.",["have","has","are having","were"],1,"Each is singular, so use has."),
("Banking Awareness & GA","Banking basics","Beginner","What is a bank deposit?",["Money placed in an account","A loan taken","A bank building","A tax"],0,"A deposit is money placed with a bank."),
("Banking Awareness & GA","Banking basics","Beginner","Which service allows money to be sent electronically between accounts?",["Fund transfer","Passbook printing","Locker service","Cheque book cover"],0,"Fund transfer moves money electronically between accounts."),
("Banking Awareness & GA","RBI and its functions","Beginner","What is the full form of RBI?",["Reserve Bank of India","Rural Bank of India","Regional Banking Institute","Reserve Banking Institution"],0,"RBI stands for Reserve Bank of India."),
("Banking Awareness & GA","Types of banks","Beginner","Which bank mainly serves its account holders with everyday banking services?",["Commercial bank","Central bank only","Development authority","Stock exchange"],0,"Commercial banks provide services such as deposits, loans and payments."),
("Banking Awareness & GA","Financial awareness","Beginner","What does ATM commonly allow a customer to do?",["Withdraw cash","Print currency","Approve laws","Set interest rates"],0,"An ATM commonly provides cash withdrawal and other account services."),
("Banking Awareness & GA","Banking basics","Beginner","What is a loan?",["Money borrowed and repayable","A gift","A bank deposit","A type of currency note"],0,"A loan is borrowed money that must be repaid under agreed terms."),
("Mental Maths","Addition and subtraction","Beginner","48 + 32 = ?",["70","80"," Content","90"],1,"48 + 32 = 80."),
("Mental Maths","Addition and subtraction","Beginner","100 − 46 = ?",["44","54","64","56"],1,"100 − 40 = 60; 60 − 6 = 54."),
("Mental Maths","Multiplication","Beginner","12 × 5 = ?",["50","55","60","65"],2,"12 × 5 = 60."),
("Mental Maths","Division","Beginner","84 ÷ 7 = ?",["10","11","12","13"],2,"7 × 12 = 84, so 84 ÷ 7 = 12."),
("Mental Maths","Squares","Beginner","What is 9 squared?",["18","27","72","81"],3,"9 squared means 9 × 9 = 81."),
("Mental Maths","Quick calculations","Beginner","25 + 25 + 25 = ?",["50","65","75","100"],2,"Three groups of 25 make 75."),
("Fractions","Numerator and denominator","Beginner","In 5/8, what is the numerator?",["5","8","13","3"],0,"The numerator is the top number, which is 5."),
("Fractions","Equivalent fractions","Beginner","Which fraction is equivalent to 2/3?",["3/4","4/6","2/5","5/6"],1,"Multiply numerator and denominator by 2: 4/6."),
("Fractions","Comparing fractions","Beginner","Which is greater?",["1/2","1/4","They are equal","Cannot compare"],0,"One-half is greater than one-quarter."),
("Fractions","Addition and subtraction","Beginner","1/5 + 2/5 = ?",["1/5","2/5","3/5","3/10"],2,"Same denominator: add numerators, 1 + 2 = 3."),
("Fractions","Fractions to percentages","Beginner","1/2 is equal to which percentage?",["10%","25%","50%","75%"],2,"1/2 × 100 = 50%."),
("Fractions","Meaning of fractions","Beginner","A whole is divided into 4 equal parts. Two parts are selected. What fraction is selected?",["1/4","2/4","3/4","4/2"],1,"Two of four equal parts are selected, so the fraction is 2/4.")
]

# Correct a deliberately guarded text field before validation.
raw = [tuple("50" if x == " Content" else x for x in row) for row in raw]
existing_ids = {q["id"] for q in d.get("practice", [])}
for i, row in enumerate(raw, 1):
    sub, topic, level, question, options, answer, explanation = row
    qid = f"pack-{i:03d}"
    if qid in existing_ids:
        continue
    d.setdefault("practice", []).append({
        "id": qid, "subject": sub, "topic": topic, "level": level,
        "question": question, "options": options, "answer": answer,
        "explanation": explanation
    })

lesson_ids = {x["id"] for x in d.get("lessons", [])}
for lesson in lessons:
    if lesson["id"] not in lesson_ids:
        d.setdefault("lessons", []).append(lesson)

# Add vocabulary to the first seven schedule days; preserve existing lessons.
daily_by_day = {int(x["day"]): x for x in d.get("daily", []) if "day" in x}
day_titles = [
("Quantitative Aptitude","Percentages: common values","10%, 25%, 50% and 75% are useful starting points. Convert a percentage into a fraction or divide by a suitable number."),
("Reasoning","Number series: differences","Compare consecutive terms. A constant difference often reveals an addition or subtraction pattern."),
("English","Subject and verb agreement","Match the verb to its subject. He works; they work. Identify the subject before choosing the verb."),
("Fractions","Numerator and denominator","The numerator counts selected parts. The denominator tells the total number of equal parts."),
("Mental Maths","Addition using place value","Split numbers into tens and ones. Add tens first, then units, and check the total."),
("Banking Awareness & GA","Basic banking services","Banks accept deposits, provide credit and support payments. Learn each service and its purpose."),
("Quantitative Aptitude","Fractions and percentages","A fraction can be converted to a percentage by multiplying it by 100.")
]
for day, (subject, title, text) in enumerate(day_titles, 1):
    item = daily_by_day.get(day)
    if item is None:
        item = {
            "id":f"day-{day:03d}", "day":day, "subject":subject,
            "level":"Beginner", "title":title, "lesson":text,
            "question":""
        }
        d.setdefault("daily", []).append(item)
    item["vocabulary"] = [
        {"word":w, "meaning":m, "example":e}
        for w,m,e in vocab[(day-1)*10:day*10]
    ]

# Add a suitable daily question to new days 4-7.
daily_questions = {
4:("Which part of a fraction shows the total equal parts?",["Numerator","Denominator","Remainder","Product"],1,"The denominator tells the total number of equal parts."),
5:("Calculate 36 + 27.",["53","63","73","62"],1,"36 + 20 = 56; 56 + 7 = 63."),
6:("Which is a common function of a commercial bank?",["Accepting deposits","Printing all currency","Making laws","Conducting elections"],0,"Commercial banks accept deposits and provide financial services."),
7:("What percentage is equal to 1/4?",["10%","20%","25%","50%"],2,"1/4 × 100 = 25%.")
}
for day, data in daily_questions.items():
    item = next(x for x in d["daily"] if int(x["day"]) == day)
    item["question"], item["options"], item["answer"], item["explanation"] = data

d["schemaVersion"] = 1
d["contentVersion"] = "2026.12.24.2"
d["publishedAt"] = date.today().isoformat()
d.setdefault("currentAffairs", [])
d.setdefault("pyq", [])

# Validate all content before writing.
def unique_ids(items, name):
    ids = [x.get("id") for x in items]
    assert all(ids), f"{name}: missing ID"
    assert len(ids) == len(set(ids)), f"{name}: duplicate IDs"

for key in ("daily","practice","lessons","pyq","currentAffairs"):
    unique_ids(d.get(key, []), key)

for q in d["practice"]:
    assert q.get("subject") and q.get("topic") and q.get("question")
    assert len(q.get("options", [])) == 4
    assert isinstance(q.get("answer"), int) and 0 <= q["answer"] < 4
    assert q.get("explanation"), f"Missing explanation: {q['id']}"

for q in d["daily"]:
    assert isinstance(q.get("day"), int) and 1 <= q["day"] <= 365
    if q.get("options"):
        assert len(q["options"]) == 4
        assert 0 <= q["answer"] < 4
    assert len(q.get("vocabulary", [])) == 10, f"Day {q['day']} needs 10 vocabulary words"

assert len({x["day"] for x in d["daily"]}) == len(d["daily"])
P.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

print("CONTENT PACK GENERATED AND VALIDATED")
print("Daily lessons:", len(d["daily"]))
print("Topic lessons:", len(d["lessons"]))
print("Practice questions:", len(d["practice"]))
print("Vocabulary words:", sum(len(x.get("vocabulary", [])) for x in d["daily"]))
print("Verified PYQs:", len(d["pyq"]))
print("Current affairs:", len(d["currentAffairs"]))
print("Scheduled days:", sorted(x["day"] for x in d["daily"]))
