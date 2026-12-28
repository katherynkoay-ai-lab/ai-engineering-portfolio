"use strict";
const lower = s => s.trim().toLowerCase();
const levels = ["", "Associate", "Bachelor", "Master", "Doctorate"];
function hasPhrase(text, skill) {
  const pattern = skill.split(/[\s‐‑–-]+/).map(s => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("[\\s‐‑–-]+");
  return new RegExp("(?<![\\w+#])" + pattern + "(?![\\w+#])", "i").test(text);
}
function rank(role, groups, degree, languages, weights) {
  const preset = role === demo.roles[0] && JSON.stringify(groups) === JSON.stringify(role.groups);
  const rows = role.profiles.map((profile,i) => {
    const matched = [], missing = [];
    let points = 0, must = 0;
    groups.forEach((skills,tier) => skills.forEach((skill,j) => {
      const found = preset ? profile.original.map(lower).includes(lower(skill)) : hasPhrase(profile.text,skill);
      if (found) {
        matched.push(skill);
        if (!tier) must++;
        points += [j < 5 ? 5 : 4, j < 5 ? 3 : 2, 1][tier];
      } else missing.push(skill);
    }));
    const education = Number(!!degree && levels.indexOf(profile.education.split(" ")[0]) >= levels.indexOf(degree));
    const language = Number(languages.length > 0 && languages.every(s => profile.languages.map(lower).includes(lower(s))));
    return {profile,matched,missing,must,points,similarity:role.similarity[i],education,language};
  });
  const maxima = ["points","similarity"].map(k => Math.max(...rows.map(r=>r[k])));
  for (const row of rows) {
    row.values = [row.points,row.similarity,row.education,row.language].map((v,i)=>maxima[i]>0?v/maxima[i]:v);
    row.parts = row.values.map((v,i)=>v*weights[i]/100);
    row.score = row.parts.reduce((a,b)=>a+b,0);
  }
  return rows.sort((a,b)=>b.score-a.score);
}
