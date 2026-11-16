// 数据说明:selectivity(录取难度 1-5)和 cost 为主观/概略参考值,非官方数据。
// 示例数据:用于演示筛选与搜索。申请前请务必以各校/奖学金官网最新信息为准。
const SCHOOLS = [
  {id:"mit",selectivity:5,ielts:7.0,cost:"6-8万美元/年",name:"麻省理工学院 MIT",country:"美国",city:"剑桥(马萨诸塞州)",fields:["计算机","电子工程","机械","数据科学"],tests:["GRE(部分专业可选)","TOEFL/IELTS"],tuition:"高",url:"https://www.mit.edu"},
  {id:"stanford",selectivity:5,ielts:7.0,cost:"6-8万美元/年",name:"斯坦福大学",country:"美国",city:"斯坦福(加州)",fields:["计算机","商科","数据科学","生物医学"],tests:["GRE(视专业)","TOEFL/IELTS"],tuition:"高",url:"https://www.stanford.edu"},
  {id:"oxford",selectivity:5,ielts:7.0,cost:"4-6万英镑/年",name:"牛津大学",country:"英国",city:"牛津",fields:["经济","法学","心理学","计算机","教育"],tests:["IELTS/TOEFL"],tuition:"高",url:"https://www.ox.ac.uk"},
  {id:"cambridge",selectivity:5,ielts:7.5,cost:"4-6万英镑/年",name:"剑桥大学",country:"英国",city:"剑桥",fields:["计算机","机械","生物医学","经济"],tests:["IELTS/TOEFL"],tuition:"高",url:"https://www.cam.ac.uk"},
  {id:"ucl",selectivity:4,ielts:7.0,cost:"3-5万英镑/年",name:"伦敦大学学院 UCL",country:"英国",city:"伦敦",fields:["教育","心理学","数据科学","经济","法学"],tests:["IELTS/TOEFL"],tuition:"高",url:"https://www.ucl.ac.uk"},
  {id:"eth",selectivity:5,ielts:6.5,cost:"约 1-2 万瑞士法郎/年(含生活费另计)",name:"苏黎世联邦理工 ETH",country:"瑞士",city:"苏黎世",fields:["计算机","电子工程","机械","数据科学"],tests:["TOEFL/IELTS"],tuition:"低",url:"https://ethz.ch"},
  {id:"tum",selectivity:3,ielts:6.5,cost:"学费低,生活费约 1-1.5 万欧元/年",name:"慕尼黑工业大学 TUM",country:"德国",city:"慕尼黑",fields:["机械","电子工程","计算机","数据科学"],tests:["TOEFL/IELTS","部分专业需德语"],tuition:"低",url:"https://www.tum.de"},
  {id:"toronto",selectivity:4,ielts:7.0,cost:"4-6万加元/年",name:"多伦多大学",country:"加拿大",city:"多伦多",fields:["计算机","数据科学","心理学","教育","商科"],tests:["TOEFL/IELTS","GRE(视专业)"],tuition:"中",url:"https://www.utoronto.ca"},
  {id:"nus",selectivity:4,ielts:6.5,cost:"3-5万新币/年",name:"新加坡国立大学 NUS",country:"新加坡",city:"新加坡",fields:["计算机","电子工程","商科","数据科学","生物医学"],tests:["TOEFL/IELTS","GRE(视专业)"],tuition:"中",url:"https://www.nus.edu.sg"},
  {id:"hku",selectivity:4,ielts:6.5,cost:"20-30万港币/年",name:"香港大学",country:"中国香港",city:"香港",fields:["商科","法学","教育","计算机","经济"],tests:["TOEFL/IELTS"],tuition:"中",url:"https://www.hku.hk"},
  {id:"melb",selectivity:3,ielts:6.5,cost:"4-5万澳元/年",name:"墨尔本大学",country:"澳大利亚",city:"墨尔本",fields:["教育","商科","生物医学","数据科学","心理学"],tests:["IELTS/TOEFL"],tuition:"中",url:"https://www.unimelb.edu.au"},
  {id:"tsinghua",selectivity:5,ielts:0,cost:"视项目,中国大陆学费较低",name:"清华大学",country:"中国大陆",city:"北京",fields:["计算机","电子工程","机械","经济","商科"],tests:["视项目:推免/统考/申请考核"],tuition:"低",url:"https://www.tsinghua.edu.cn"}
];

const PROGRAMS = [
  {field:"计算机",degrees:"硕士 / 博士",prereq:["数据结构与算法","线性代数","概率统计","编程(Python/C++/Java)"],tests:"GRE(部分学校)、TOEFL/IELTS",careers:"软件工程师、算法/AI 研究员、系统架构师",tip:"项目/实习/论文经历比单纯成绩更重要。"},
  {field:"数据科学",degrees:"硕士 / 博士",prereq:["统计学","线性代数","微积分","编程(Python/R)","机器学习基础"],tests:"GRE(常见)、TOEFL/IELTS",careers:"数据科学家、数据分析师、机器学习工程师",tip:"准备一两个完整的数据项目放在作品集里。"},
  {field:"电子工程",degrees:"硕士 / 博士",prereq:["电路分析","信号与系统","微积分","数字逻辑"],tests:"GRE(常见)、TOEFL/IELTS",careers:"芯片/硬件工程师、通信工程师、嵌入式开发",tip:"本科课程背景匹配度会被重点审查。"},
  {field:"机械",degrees:"硕士 / 博士",prereq:["工程力学","热力学","材料力学","CAD 基础"],tests:"GRE(视学校)、TOEFL/IELTS",careers:"机械设计、机器人、制造与自动化",tip:"德国、瑞士学校对本科专业对口要求较严格。"},
  {field:"商科",degrees:"硕士 / MBA",prereq:["经济学原理","会计/财务基础","统计学"],tests:"GMAT 或 GRE、TOEFL/IELTS",careers:"咨询、金融、市场营销、产品运营",tip:"MBA 通常要求若干年工作经验。"},
  {field:"经济",degrees:"硕士 / 博士",prereq:["微观/宏观经济学","计量经济学","微积分","线性代数"],tests:"GRE(常见)、TOEFL/IELTS",careers:"研究员、政策分析、金融、学术",tip:"博士申请极看重数学基础和科研推荐信。"},
  {field:"生物医学",degrees:"硕士 / 博士",prereq:["生物化学","细胞生物学","遗传学","实验技能"],tests:"TOEFL/IELTS,部分学校需 GRE",careers:"科研、生物医药、临床研究",tip:"实验室经历和推荐信是关键。"},
  {field:"心理学",degrees:"硕士 / 博士",prereq:["心理学导论","研究方法","统计学"],tests:"TOEFL/IELTS,部分学校需 GRE",careers:"研究、咨询、用户研究、教育",tip:"临床方向可能要求相关实践时长。"},
  {field:"教育",degrees:"硕士 / 博士",prereq:["教育学基础","研究方法"],tests:"TOEFL/IELTS",careers:"教师、教育研究、教育管理、教育科技",tip:"部分项目需要教学经验。"},
  {field:"法学",degrees:"LLM / JD / 博士",prereq:["法学基础课程","英语写作"],tests:"TOEFL/IELTS;美国 JD 需 LSAT/GRE",careers:"律师、法务、国际组织、学术",tip:"LLM 与 JD 的要求差别很大,先确认目标。"}
];

const SCHOLARSHIPS = [
  {name:"Chevening 奖学金",country:"英国",level:["硕士"],covers:"学费、生活费、往返机票等(以官方为准)",who:"英国政府资助,需有一定工作经验,毕业后回国",timing:"通常秋季开放申请,次年入学",url:"https://www.chevening.org"},
  {name:"Gates Cambridge 奖学金",country:"英国",level:["硕士","博士"],covers:"剑桥大学学费、生活费等",who:"申请剑桥研究生的国际学生,看重学术与领导力",timing:"随剑桥申请截止日期,通常秋冬季",url:"https://www.gatescambridge.org"},
  {name:"Fulbright 富布赖特项目",country:"美国",level:["硕士","博士","访问学者"],covers:"视国家项目而定",who:"通过本国 Fulbright 委员会申请,各国要求不同",timing:"各国时间不同,请看本国官网",url:"https://fulbrightprogram.org"},
  {name:"DAAD 奖学金",country:"德国",level:["硕士","博士"],covers:"生活费、保险、旅费补贴等(视项目)",who:"面向国际学生,有多个子项目",timing:"多数项目为秋季前后截止",url:"https://www.daad.de/en/"},
  {name:"Erasmus Mundus 联合硕士",country:"欧洲多国",level:["硕士"],covers:"学费、旅费、生活费(视项目)",who:"在多个欧洲国家完成联合学位",timing:"各项目独立申请,通常上一年秋冬季",url:"https://erasmus-plus.ec.europa.eu"},
  {name:"Vanier 加拿大研究生奖学金",country:"加拿大",level:["博士"],covers:"博士研究资助",who:"需由加拿大学校提名",timing:"通过学校内部提名流程,秋季",url:"https://vanier.gc.ca"},
  {name:"Australia Awards",country:"澳大利亚",level:["硕士","博士"],covers:"学费、生活费等",who:"面向特定发展中国家公民",timing:"视国家,通常年初到年中开放",url:"https://www.dfat.gov.au/people-to-people/australia-awards"},
  {name:"香港博士研究生奖学金 HKPFS",country:"中国香港",level:["博士"],covers:"月度津贴与会议/研究补助",who:"申请香港高校博士的优秀学生",timing:"通常随各校博士申请,上一年12月前后",url:"https://cerg1.ugc.edu.hk/hkpfs/index.html"},
  {name:"中国政府奖学金 CSC",country:"中国大陆",level:["本科","硕士","博士"],covers:"学费、住宿、生活费、医疗保险(视类型)",who:"面向外国留学生来华学习;另有国家留学基金委公派项目",timing:"通常春季前后",url:"https://www.campuschina.org"}
];

// 奖学金匹配规则(概略,供初筛;具体条件以官网为准)
const SCHOLARSHIP_RULES = {
  "Chevening 奖学金": {countries:["英国"], minGpa:3.3, workYears:2},
  "Gates Cambridge 奖学金": {countries:["英国"], minGpa:3.7, workYears:0},
  "Fulbright 富布赖特项目": {countries:["美国"], minGpa:3.3, workYears:0},
  "DAAD 奖学金": {countries:["德国"], minGpa:3.0, workYears:0},
  "Erasmus Mundus 联合硕士": {countries:[], minGpa:3.2, workYears:0, europe:true},
  "Vanier 加拿大研究生奖学金": {countries:["加拿大"], minGpa:3.8, workYears:0},
  "Australia Awards": {countries:["澳大利亚"], minGpa:3.0, workYears:2},
  "香港博士研究生奖学金 HKPFS": {countries:["中国香港"], minGpa:3.5, workYears:0},
  "中国政府奖学金 CSC": {countries:["中国大陆"], minGpa:3.0, workYears:0}
};

module.exports = { SCHOOLS, PROGRAMS, SCHOLARSHIPS, SCHOLARSHIP_RULES, DATA_UPDATED: '2026-11' };
