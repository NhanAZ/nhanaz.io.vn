export const categories = {
  technology: { vi: "Công nghệ", en: "Technology" },
  design: { vi: "Thiết kế", en: "Design" },
  personal: { vi: "Cá nhân", en: "Personal" },
  education: { vi: "Học tập", en: "Education" },
  society: { vi: "Xã hội", en: "Society" },
  philosophy: { vi: "Triết học", en: "Philosophy" },
  literature: { vi: "Văn học", en: "Literature" },
};

export const topics = {
  minecraft: { vi: "Minecraft", en: "Minecraft", aliases: "bedrock pocket edition mcpe" },
  bedrock: { vi: "Bedrock", en: "Bedrock", aliases: "minecraft bedrock edition mcpe" },
  bes: { vi: "Bedrock Engineering Suite", en: "Bedrock Engineering Suite", aliases: "bes bedrockdebugproxy" },
  protocol: { vi: "Giao thức", en: "Protocol", aliases: "packet schema codec gói tin" },
  networking: { vi: "Mạng máy tính", en: "Networking", aliases: "network raknet datagram udp" },
  capture: { vi: "Capture", en: "Capture", aliases: "recording session packet recording bản ghi" },
  nbt: { vi: "NBT", en: "NBT", aliases: "named binary tag chunk subchunk palette" },
  golem: { vi: "Golem", en: "Golem", aliases: "golemagent golem network" },
  mcp: { vi: "MCP", en: "MCP", aliases: "model context protocol" },
  testing: { vi: "Kiểm thử", en: "Testing", aliases: "test validation regression kiểm tra hồi quy" },
  pocketmine: { vi: "PocketMine-MP", en: "PocketMine-MP", aliases: "pmmp php server" },
  programming: { vi: "Lập trình", en: "Programming", aliases: "code coding software phần mềm" },
  "open-source": { vi: "Mã nguồn mở", en: "Open source", aliases: "oss github repository repo" },
  security: { vi: "Bảo mật", en: "Security", aliases: "reverse engineering dịch ngược encryption mã hóa" },
  ai: { vi: "Trí tuệ nhân tạo", en: "Artificial intelligence", aliases: "ai chatgpt codex llm" },
  web: { vi: "Website", en: "Website", aliases: "web nextjs markdown docs tài liệu" },
  "graphic-design": { vi: "Thiết kế đồ họa", en: "Graphic design", aliases: "brandbook branding visual" },
  milestones: { vi: "Dấu mốc", en: "Milestones", aliases: "thành tích achievements portfolio" },
  "personal-notes": { vi: "Nhật ký", en: "Journal", aliases: "cá nhân personal story câu chuyện" },
  "student-life": { vi: "Đời sinh viên", en: "Student life", aliases: "đại học học tập university education" },
  politics: { vi: "Chính trị", en: "Politics", aliases: "đảng đoàn thanh niên political" },
  law: { vi: "Pháp luật", en: "Law", aliases: "pháp lý legal justice tử hình" },
  physics: { vi: "Vật lý", en: "Physics", aliases: "science khoa học vũ trụ universe" },
  poetry: { vi: "Thơ", en: "Poetry", aliases: "poem literature văn học" },
};

export const labelFor = (table, id, locale) => table[id]?.[locale] || id;

export function normalizeSearch(value = "") {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function distanceWithin(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return false;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    if (Math.min(...current) > limit) return false;
    previous = current;
  }
  return previous[b.length] <= limit;
}

export function prepareSearch(entries) {
  return entries.map((entry) => {
    const title = normalizeSearch(entry.title);
    const taxonomy = [categories[entry.category]?.vi, categories[entry.category]?.en,
      ...entry.topics.flatMap((id) => [id, topics[id]?.vi, topics[id]?.en, topics[id]?.aliases])].join(" ");
    const fields = [
      [title, 12], [normalizeSearch(taxonomy), 7],
      [normalizeSearch(entry.keywords || ""), 5], [normalizeSearch(entry.description), 3],
      [normalizeSearch(entry.url), 2], [normalizeSearch(entry.date), 2],
    ].map(([text, weight]) => ({ words: text.split(" ").filter(Boolean), weight }));
    return { entry, title, fields, body: new Set(normalizeSearch(entry.text || "").split(" ").filter(Boolean)) };
  });
}

export function searchPrepared(index, query = "") {
  const phrase = normalizeSearch(query);
  if (!phrase) return index.map(({ entry }) => ({ entry, score: 0 }));
  const tokens = phrase.split(" ");
  return index.flatMap(({ entry, title, fields, body }) => {
    let score = title === phrase ? 100 : title.includes(phrase) ? 35 : 0;
    for (const token of tokens) {
      let best = body.has(token) ? 1 : 0;
      for (const { words, weight } of fields) {
        for (const word of words) {
          if (word === token) best = Math.max(best, weight);
          else if (word.startsWith(token)) best = Math.max(best, weight * 0.8);
          else if (token.length >= 4 && distanceWithin(token, word, token.length >= 8 ? 2 : 1)) {
            best = Math.max(best, weight * 0.4);
          }
        }
      }
      if (!best) return [];
      score += best;
    }
    return [{ entry, score }];
  }).sort((a, b) => b.score - a.score || b.entry.date.localeCompare(a.entry.date));
}

export function searchEntries(entries, query = "") {
  return searchPrepared(prepareSearch(entries), query);
}
