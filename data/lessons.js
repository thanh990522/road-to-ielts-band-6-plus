/* Road to IELTS 6.0+ · danh sách 24 buổi Phase 1
   Nguồn: IELTS_Phase1_Production_Plan.xlsx (sheet Syllabus).
   Khi xuất bản một bài mới:
     1. đặt file vào lessons/<slug>/index.html (audio vào lessons/<slug>/audio/)
     2. đổi status của bài đó thành "published" và điền path: "lessons/<slug>/" và publishedAt: "YYYY-MM-DD"
     (bài có publishedAt mới nhất sẽ hiện ở mục "Bài mới nhất")
   homework: status "soon" = sắp có · "open" = đang mở (điền path tới trang bài tập) · "closed" = đã đóng
   audio: "mp3" = bài có file mp3 cho cả 4 part Listening (lessons/<slug>/audio/lp1.mp3 … lp4.mp3);
     không có trường này = bài chưa có mp3, trình duyệt đọc transcript bằng giọng máy
   status: "published" = đã có · "coming" = sắp cập nhật · "planned" = trong lộ trình */
window.LESSONS = [
 {
  "n": 1,
  "topic": "People, Identity & Relationships",
  "vi": "Con người, bản sắc & các mối quan hệ",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Present simple vs continuous · stative verbs · subject–verb agreement across a long subject",
  "listening": [
   "P1 Joining a community centre",
   "P2 A guide to a family history centre",
   "P3 Planning a project on family networks",
   "P4 Lecture: how communities hold together"
  ],
  "reading": [
   "P1 Keeping kinship records",
   "P2 Do we still know our neighbours?",
   "P3 Measuring identity in social research"
  ],
  "speaking": [
   "Part 1 You and the people around you",
   "Part 2 Describe a person who has influenced you",
   "Part 3 Family, community and change"
  ],
  "writing": [
   "Task 1 · table",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-01-people-identity-relationships/",
  "publishedAt": "2026-12-27",
  "slug": "topic-01-people-identity-relationships"
 },
 {
  "n": 2,
  "topic": "Home, Neighbourhood & City Life",
  "vi": "Nhà ở, khu phố & cuộc sống đô thị",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Past simple vs past continuous · used to and would · past perfect",
  "listening": [
   "P1 Renting a flat",
   "P2 A tour of a regenerated district",
   "P3 A project on how a street changed",
   "P4 Lecture: why cities spread outwards"
  ],
  "reading": [
   "P1 A street that changed twice",
   "P2 Should cities build up or build out?",
   "P3 Measuring what makes a neighbourhood work"
  ],
  "speaking": [
   "Part 1 Where you live",
   "Part 2 Describe a place in your town that has changed",
   "Part 3 Housing, planning and city life"
  ],
  "writing": [
   "Task 1 · table",
   "Task 2 · advantages and disadvantages"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-02-home-neighbourhood-city-life/",
  "publishedAt": "2026-12-30",
  "slug": "topic-02-home-neighbourhood-city-life"
 },
 {
  "n": 3,
  "topic": "Work, Study & the Changing Workplace",
  "vi": "Công việc, học tập & nơi làm việc thay đổi",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Present perfect simple vs continuous · for, since, yet, already, still",
  "listening": [
   "P1 Registering with a recruitment agency",
   "P2 First day at a new company",
   "P3 A survey on working while studying",
   "P4 Lecture: the invention of the week"
  ],
  "reading": [
   "P1 The end of the nine-to-five",
   "P2 Does remote work actually work?",
   "P3 Counting the work: a short history of measuring productivity"
  ],
  "speaking": [
   "Part 1 Work and study",
   "Part 2 Describe a job you would like to do in the future",
   "Part 3 Careers, training and the workplace"
  ],
  "writing": [
   "Task 1 · bar chart",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-03-work-study-the-changing-workplace/",
  "publishedAt": "2027-01-01",
  "slug": "topic-03-work-study-the-changing-workplace"
 },
 {
  "n": 4,
  "topic": "Food, Diet & Daily Routine",
  "vi": "Ẩm thực, chế độ ăn & thói quen hằng ngày",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Comparatives and superlatives · modifying comparatives · quantifiers with countable and uncountable nouns",
  "listening": [
   "P1 Riverside Community Kitchen",
   "P2 Greenfield Food Hub",
   "P3 A project on student eating habits",
   "P4 Lecture: the history of food preservation"
  ],
  "reading": [
   "P1 Measuring Hunger",
   "P2 Why “Eat Local” Is the Wrong Advice",
   "P3 Why Nutrition Science Keeps Changing Its Mind"
  ],
  "speaking": [
   "Part 1 Food and cooking",
   "Part 2 Describe a meal you had with your friends",
   "Part 3 Food in society"
  ],
  "writing": [
   "Task 1 · table",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "open", "path": "homework/topic-04-food-diet-daily-routine/" },
  "status": "published",
  "path": "lessons/topic-04-food-diet-daily-routine/",
  "slug": "topic-04-food-diet-daily-routine",
  "publishedAt": "2026-12-05",
  "audio": "mp3"
 },
 {
  "n": 5,
  "topic": "Travel, Holidays & Transport",
  "vi": "Du lịch, kỳ nghỉ & giao thông",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Articles · countable and uncountable nouns · the number of versus the amount of",
  "listening": [
   "P1 Lakeside Coach Tours: booking a day trip",
   "P2 Northgate Transport Museum: a guide",
   "P3 A project on how students travel",
   "P4 Lecture: closing and reopening a railway"
  ],
  "reading": [
   "P1 Counting the Visitors",
   "P2 Is Cheap Flying Worth the Cost?",
   "P3 The Road That Filled Itself"
  ],
  "speaking": [
   "Part 1 Travel and transport",
   "Part 2 Describe a long journey you had",
   "Part 3 Tourism, transport and places"
  ],
  "writing": [
   "Task 1 · line graph",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-05-travel-holidays-transport/",
  "slug": "topic-05-travel-holidays-transport",
  "publishedAt": "2026-12-07",
  "audio": "mp3"
 },
 {
  "n": 6,
  "topic": "Technology & Everyday Devices",
  "vi": "Công nghệ & thiết bị hằng ngày",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Future forms · degrees of certainty · future continuous and future perfect",
  "listening": [
   "P1 Brightline Electronics: reporting a faulty tablet",
   "P2 Riverside Repair Café: a tour for volunteers",
   "P3 A project on screen time and sleep",
   "P4 Lecture: how a technology spreads"
  ],
  "reading": [
   "P1 How the Mobile Phone Reached Everyone",
   "P2 Repair, Don’t Replace",
   "P3 Measuring What Screens Do to Us"
  ],
  "speaking": [
   "Part 1 Technology in your day",
   "Part 2 Describe an electronic device that is important to you",
   "Part 3 Technology and society"
  ],
  "writing": [
   "Task 1 · line graph",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-06-technology-everyday-devices/",
  "slug": "topic-06-technology-everyday-devices",
  "publishedAt": "2026-12-17"
 },
 {
  "n": 7,
  "topic": "Health, Exercise & Well-being",
  "vi": "Sức khoẻ, thể dục & sự an lành",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "Modals of obligation and permission · deductions about the present and the past",
  "listening": [
   "P1 Parkside Health Centre: registering as a new patient",
   "P2 Westbrook Leisure Centre: a tour for new members",
   "P3 A project on sitting and health",
   "P4 Lecture: how sleep research is done"
  ],
  "reading": [
   "P1 A Tax on Sugar",
   "P2 Does Exercise Advice Actually Work?",
   "P3 Measuring Well-being"
  ],
  "speaking": [
   "Part 1 Health and exercise",
   "Part 2 Describe an activity that you do to keep healthy",
   "Part 3 Health, prevention and the state"
  ],
  "writing": [
   "Task 1 · pie charts",
   "Task 2 · problem and solution"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-07-health-exercise-well-being/",
  "slug": "topic-07-health-exercise-well-being",
  "publishedAt": "2026-12-17"
 },
 {
  "n": 8,
  "topic": "Shopping, Money & Consumer Habits",
  "vi": "Mua sắm, tiền bạc & thói quen tiêu dùng",
  "freq": "very common",
  "freqVi": "Rất hay gặp",
  "grammar": "The passive across tenses · passive reporting · nominalisation",
  "listening": [
   "P1 Hartley’s customer service: returning a faulty item",
   "P2 Hallgate Market: a guide to a covered market",
   "P3 A project on impulse buying",
   "P4 Lecture: how the supermarket was designed"
  ],
  "reading": [
   "P1 The Rise of the Second-hand Market",
   "P2 Do Discounts Really Save You Money?",
   "P3 Measuring What Households Spend"
  ],
  "speaking": [
   "Part 1 Shopping and money",
   "Part 2 Describe something you bought and later regretted buying",
   "Part 3 Consumers, prices and advertising"
  ],
  "writing": [
   "Task 1 · bar chart",
   "Task 2 · two-part question"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-08-shopping-money-consumer-habits/",
  "publishedAt": "2026-12-18",
  "slug": "topic-08-shopping-money-consumer-habits"
 },
 {
  "n": 9,
  "topic": "Education Systems & Learning Online",
  "vi": "Hệ thống giáo dục & học trực tuyến",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Relative clauses, defining and non-defining · reduced relatives",
  "listening": [
   "P1 Riverside Adult Education Centre: enrolling on an evening course",
   "P2 An open day at Ashworth College",
   "P3 A project on online learning",
   "P4 Lecture: how examinations began"
  ],
  "reading": [
   "P1 A change in a school system",
   "P2 Can online courses replace a classroom?",
   "P3 Measuring what a student has learned"
  ],
  "speaking": [
   "Part 1 Studying",
   "Part 2 Describe a subject you would like to study in the future",
   "Part 3 Education, access and technology"
  ],
  "writing": [
   "Task 1 · table: adults completing an online course, by age",
   "Task 2 · problem and solution: unfinished online courses"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-09-education-systems-learning-online/",
  "publishedAt": "2026-12-23",
  "slug": "topic-09-education-systems-learning-online"
 },
 {
  "n": 10,
  "topic": "The Environment & Daily Choices",
  "vi": "Môi trường & lựa chọn hằng ngày",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Gerunds and infinitives · verbs that change meaning · the infinitive of purpose",
  "listening": [
   "P1 Westbridge District Council: signing up for garden waste collection",
   "P2 A tour of the Hollin Vale recycling centre",
   "P3 A project on household waste",
   "P4 Lecture: why recycling rates stopped rising"
  ],
  "reading": [
   "P1 A local environmental scheme: the Stockholm congestion charge",
   "P2 Do individual choices matter?",
   "P3 Measuring a carbon footprint"
  ],
  "speaking": [
   "Part 1 The environment where you live",
   "Part 2 Describe a change you have made to help the environment",
   "Part 3 Environment, cost and responsibility"
  ],
  "writing": [
   "Task 1 · process diagram: food waste to electricity and fertiliser",
   "Task 2 · opinion: can individuals improve the environment?"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-10-the-environment-daily-choices/",
  "publishedAt": "2026-12-24",
  "slug": "topic-10-the-environment-daily-choices"
 },
 {
  "n": 11,
  "topic": "Media, News & Reliability",
  "vi": "Truyền thông, tin tức & độ tin cậy",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Conditionals 0, 1 and 2 · unless and provided that · adverbs of degree for hedging",
  "listening": [
   "P1 The Elmsworth Gazette: subscribing to a local paper",
   "P2 A tour of the Elmsworth Gazette newsroom",
   "P3 A project on where students get news",
   "P4 Lecture: how a false story spreads"
  ],
  "reading": [
   "P1 How a story spread: the Martian “panic” of 1938",
   "P2 Is the news worse than it used to be?",
   "P3 Measuring trust in the media"
  ],
  "speaking": [
   "Part 1 News and media",
   "Part 2 Describe a news story you remember",
   "Part 3 Media, trust and regulation"
  ],
  "writing": [
   "Task 1 · bar chart: daily hours spent on digital media, by device",
   "Task 2 · opinion: should social media companies remove false information?"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-11-media-news-reliability/",
  "publishedAt": "2026-12-25",
  "slug": "topic-11-media-news-reliability"
 },
 {
  "n": 12,
  "topic": "Sport, Leisure & Free Time",
  "vi": "Thể thao, giải trí & thời gian rảnh",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Conditionals 3 and mixed · wishes with wish and if only · participle clauses",
  "listening": [
   "P1 Kestrel Badminton Club: joining as a new member",
   "P2 A guide to the new Millbrook Sports Centre",
   "P3 A project on why people stop playing sport",
   "P4 Lecture: the rise and fall of jai alai in the United States"
  ],
  "reading": [
   "P1 Why a sport declined: cricket in the United States",
   "P2 Should sport be compulsory at school?",
   "P3 Measuring participation"
  ],
  "speaking": [
   "Part 1 Free time",
   "Part 2 Describe an activity you do in your free time",
   "Part 3 Sport, facilities and participation"
  ],
  "writing": [
   "Task 1 · line graph: who Americans spend their time with, 2010–2024",
   "Task 2 · discuss both views: host major sporting events or fund local facilities?"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-12-sport-leisure-free-time/",
  "publishedAt": "2026-12-26",
  "slug": "topic-12-sport-leisure-free-time"
 },
 {
  "n": 13,
  "topic": "Family Change & Ageing Populations",
  "vi": "Gia đình thay đổi & dân số già hoá",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "although, despite and while · so and such · intensifiers",
  "listening": [
   "P1 Larchwood Home Care: arranging visits after a hip operation",
   "P2 A tour of Elmwood Day Centre for new volunteers",
   "P3 A project on living arrangements in later life",
   "P4 Lecture: what an ageing population costs"
  ],
  "reading": [
   "P1 Caring for an ageing population",
   "P2 Should families or the state care for the old?",
   "P3 Measuring life expectancy"
  ],
  "speaking": [
   "Part 1 Family",
   "Part 2 Describe an older person you admire",
   "Part 3 Ageing, care and generations"
  ],
  "writing": [
   "Task 1 · table: population aged 65 and over in six countries, 1960–2050",
   "Task 2 · advantages and disadvantages: grandparents looking after grandchildren"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "published",
  "path": "lessons/topic-13-family-change-ageing-populations/",
  "publishedAt": "2026-12-26",
  "slug": "topic-13-family-change-ageing-populations"
 },
 {
  "n": 14,
  "topic": "Tourism & Its Effects on Places",
  "vi": "Du lịch & tác động đến địa phương",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Reported speech, statements and questions · reporting verbs and their patterns",
  "listening": [
   "P1 Booking a guided tour",
   "P2 A walking tour of an old town",
   "P3 A project on visitor pressure",
   "P4 Lecture: when a town limited tourism"
  ],
  "reading": [
   "P1 A town that limited tourism",
   "P2 Does tourism help or harm local culture?",
   "P3 Measuring carrying capacity"
  ],
  "speaking": [
   "Part 1 Holidays and visitors",
   "Part 2 Describe a tourist place in your country",
   "Part 3 Tourism, places and money"
  ],
  "writing": [
   "Task 1 · mixed charts",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-14-tourism-its-effects-on-places"
 },
 {
  "n": 15,
  "topic": "Advertising & Consumer Behaviour",
  "vi": "Quảng cáo & hành vi người tiêu dùng",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Phrasal verbs and their formal equivalents · verbs + prepositions · adjectives + prepositions",
  "listening": [
   "P1 Placing an advertisement",
   "P2 A briefing at an advertising agency",
   "P3 A project on advertising to children",
   "P4 Lecture: how advertising changed"
  ],
  "reading": [
   "P1 How advertising changed",
   "P2 Should advertising to children be banned?",
   "P3 Measuring whether an advertisement worked"
  ],
  "speaking": [
   "Part 1 Advertising",
   "Part 2 Describe an advertisement you remember",
   "Part 3 Advertising, children and regulation"
  ],
  "writing": [
   "Task 1 · pie charts",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-15-advertising-consumer-behaviour"
 },
 {
  "n": 16,
  "topic": "Crime, Law & Community Safety",
  "vi": "Tội phạm, pháp luật & an toàn cộng đồng",
  "freq": "common",
  "freqVi": "Hay gặp",
  "grammar": "Cohesion: reference words, substitution and ellipsis",
  "listening": [
   "P1 Reporting a lost item",
   "P2 A talk on neighbourhood safety",
   "P3 A project on reporting rates",
   "P4 Lecture: a policing experiment"
  ],
  "reading": [
   "P1 A policing experiment",
   "P2 Does punishment prevent crime?",
   "P3 Measuring crime"
  ],
  "speaking": [
   "Part 1 Rules and safety",
   "Part 2 Describe a rule you think should change",
   "Part 3 Crime, prevention and punishment"
  ],
  "writing": [
   "Task 1 · bar chart",
   "Task 2 · two-part question"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-16-crime-law-community-safety"
 },
 {
  "n": 17,
  "topic": "Architecture, Housing & Urban Planning",
  "vi": "Kiến trúc, nhà ở & quy hoạch đô thị",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Hedging with modals and adverbs · complex noun phrases",
  "listening": [
   "P1 Applying for planning advice",
   "P2 A site tour of a new development",
   "P3 A project on affordable housing",
   "P4 Lecture: how a building goes up"
  ],
  "reading": [
   "P1 A housing scheme",
   "P2 Should we build taller?",
   "P3 Measuring what makes housing affordable"
  ],
  "speaking": [
   "Part 1 Buildings and housing",
   "Part 2 Describe a building you find impressive",
   "Part 3 Planning, housing and cities"
  ],
  "writing": [
   "Task 1 · map change",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-17-architecture-housing-urban-planning"
 },
 {
  "n": 18,
  "topic": "Artificial Intelligence & Data Privacy",
  "vi": "Trí tuệ nhân tạo & quyền riêng tư dữ liệu",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Cause and effect structures · result clauses with so … that",
  "listening": [
   "P1 Setting up an online account",
   "P2 A briefing on a new office system",
   "P3 A project on data consent",
   "P4 Lecture: what automation did to one industry"
  ],
  "reading": [
   "P1 An automation study",
   "P2 Who owns your data?",
   "P3 Measuring bias in a system"
  ],
  "speaking": [
   "Part 1 Computers and the internet",
   "Part 2 Describe a task you would let a machine do",
   "Part 3 Automation, work and privacy"
  ],
  "writing": [
   "Task 1 · line graph",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-18-artificial-intelligence-data-privacy"
 },
 {
  "n": 19,
  "topic": "Renewable Energy & Climate Policy",
  "vi": "Năng lượng tái tạo & chính sách khí hậu",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Question forms · question tags · indirect questions",
  "listening": [
   "P1 Switching energy supplier",
   "P2 A tour of a wind and solar site",
   "P3 A project on home energy use",
   "P4 Lecture: how one country changed its energy mix"
  ],
  "reading": [
   "P1 An energy transition",
   "P2 Are subsidies the right tool?",
   "P3 Measuring emissions"
  ],
  "speaking": [
   "Part 1 Energy and weather",
   "Part 2 Describe a change your country should make",
   "Part 3 Energy, policy and cost"
  ],
  "writing": [
   "Task 1 · pie charts",
   "Task 2 · problem and solution"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-19-renewable-energy-climate-policy"
 },
 {
  "n": 20,
  "topic": "Conservation & Endangered Species",
  "vi": "Bảo tồn & các loài nguy cấp",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Review: all tenses under time pressure",
  "listening": [
   "P1 Booking a wildlife volunteering week",
   "P2 A talk at a nature reserve",
   "P3 A project on counting a species",
   "P4 Lecture: a conservation project"
  ],
  "reading": [
   "P1 A conservation project",
   "P2 Should we save every species?",
   "P3 Measuring a population you cannot see"
  ],
  "speaking": [
   "Part 1 Animals and nature",
   "Part 2 Describe an animal or a place worth protecting",
   "Part 3 Conservation, land and cost"
  ],
  "writing": [
   "Task 1 · line graph",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-20-conservation-endangered-species"
 },
 {
  "n": 21,
  "topic": "Art, Museums & Cultural Heritage",
  "vi": "Nghệ thuật, bảo tàng & di sản văn hoá",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Recycling: the two points this class got wrong most often",
  "listening": [
   "P1 Booking a group visit to a gallery",
   "P2 A gallery introduction talk",
   "P3 A project on museum visitors",
   "P4 Lecture: a museum that changed its approach"
  ],
  "reading": [
   "P1 A museum that changed its approach",
   "P2 Should the public pay for the arts?",
   "P3 Measuring the value of a museum"
  ],
  "speaking": [
   "Part 1 Art and culture",
   "Part 2 Describe a museum or an exhibition you visited",
   "Part 3 Art, heritage and funding"
  ],
  "writing": [
   "Task 1 · table",
   "Task 2 · discuss both views"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-21-art-museums-cultural-heritage"
 },
 {
  "n": 22,
  "topic": "Globalisation & International Trade",
  "vi": "Toàn cầu hoá & thương mại quốc tế",
  "freq": "less common",
  "freqVi": "Ít gặp hơn",
  "grammar": "Recycling: the two points this class got wrong most often",
  "listening": [
   "P1 Arranging a shipment",
   "P2 A tour of a distribution centre",
   "P3 A project on where products come from",
   "P4 Lecture: a trade dispute"
  ],
  "reading": [
   "P1 A trade dispute",
   "P2 Has globalisation helped or hurt?",
   "P3 Measuring where a product is made"
  ],
  "speaking": [
   "Part 1 Things you buy",
   "Part 2 Describe a product from another country that is popular where you live",
   "Part 3 Trade, jobs and prices"
  ],
  "writing": [
   "Task 1 · bar chart",
   "Task 2 · advantages and disadvantages"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-22-globalisation-international-trade"
 },
 {
  "n": 23,
  "topic": "Language, Communication & Translation",
  "vi": "Ngôn ngữ, giao tiếp & dịch thuật",
  "freq": "rare but examinable",
  "freqVi": "Hiếm nhưng có thể thi",
  "grammar": "Recycling: the two points this class got wrong most often",
  "listening": [
   "P1 Enrolling on a language course",
   "P2 An introduction to a language centre",
   "P3 A project on how children learn words",
   "P4 Lecture: a language that nearly disappeared"
  ],
  "reading": [
   "P1 A language that nearly disappeared",
   "P2 Is anything really lost in translation?",
   "P3 Measuring fluency"
  ],
  "speaking": [
   "Part 1 Languages",
   "Part 2 Describe a language you would like to learn",
   "Part 3 Language, schools and technology"
  ],
  "writing": [
   "Task 1 · table",
   "Task 2 · two-part question"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-23-language-communication-translation"
 },
 {
  "n": 24,
  "topic": "Science, Space & Research Methods",
  "vi": "Khoa học, không gian & phương pháp nghiên cứu",
  "freq": "rare but examinable",
  "freqVi": "Hiếm nhưng có thể thi",
  "grammar": "Recycling: full grammar audit before Phase 2",
  "listening": [
   "P1 Signing up for a research study",
   "P2 A tour of a science centre",
   "P3 A project with a flawed method",
   "P4 Lecture: a research finding that did not replicate"
  ],
  "reading": [
   "P1 A research finding",
   "P2 Should all research be made public?",
   "P3 Measuring certainty"
  ],
  "speaking": [
   "Part 1 Science",
   "Part 2 Describe a scientific discovery you find interesting",
   "Part 3 Science, funding and trust"
  ],
  "writing": [
   "Task 1 · line graph",
   "Task 2 · opinion"
  ],
  "review": "50 questions · 25 vocab + 25 grammar",
  "questions": 130,
  "homework": { "status": "soon", "path": null },
  "status": "planned",
  "path": null,
  "slug": "topic-24-science-space-research-methods"
 }
];
