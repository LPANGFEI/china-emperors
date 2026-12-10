export const EVENT_TYPES = {
  battle: "战役",
  coup: "政变",
  treaty: "盟约",
  reform: "改革",
  tour: "巡幸",
  sacrifice: "祭祀",
  exile: "流亡",
  other: "其他",
};

export const TITLE_TYPES = {
  emperor: "皇帝",
  king: "王",
  duke: "公",
  khan: "汗",
  chanyu: "单于",
  tsenpo: "赞普",
};

export const REVIEW_STATUS = {
  verified: "已复核",
  pending: "待复核",
  disputed: "有争议",
};

export const CONFIDENCE = {
  high: "高",
  medium: "中",
  low: "低",
};

export const RELATION_TYPES = {
  father: "父",
  mother: "母",
  spouse: "配偶",
  child: "子女",
  sibling: "兄弟姐妹",
  adopted: "过继",
  succeeded: "继位",
  usurped: "篡位",
  abdicated_to: "禅位于",
  marriage_alliance: "联姻",
};

export const PLACE_KINDS = {
  capital: "都城",
  birth: "出生地",
  death: "卒地",
  tomb: "陵墓",
  fief: "封地",
  event: "事件地点",
};

export const PRECISION = {
  exact: "确址",
  approx: "大致定位",
  unknown: "无法定位",
};

export const RELIABILITY = {
  contemporary: "同时代",
  near_contemporary: "近同时代",
  later_copy: "后世摹本",
  imagined: "想象",
  unknown: "unknown",
};

export const SOURCE_TYPES = {
  official_history: "正史",
  chronicle: "编年/纪事本末",
  court_record: "实录/诏令",
  pre_qin_text: "先秦典籍",
  archaeology: "考古/出土文献",
  archive: "档案",
  gazetteer: "地方志",
  literary_collection: "文集/碑传",
  institutional: "政书",
  misc: "笔记野史",
  external: "域外记载",
};
