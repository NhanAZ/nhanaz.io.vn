import { useState } from "react";
import { FilterSelect } from "./filter-select.jsx";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import * as Tooltip from "@radix-ui/react-tooltip";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  ArrowRight, BookOpen, Box, Clock3, CodeXml, Coffee, Dice5,
  Feather, LayoutGrid, LibraryBig, List, Orbit, Palette, Shuffle,
} from "lucide-react";
import { Button } from "./ui/button.jsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./ui/dialog.jsx";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs.jsx";

const sections = {
  all: [LibraryBig, "Tất cả", "All"],
  code: [CodeXml, "Code", "Code"],
  minecraft: [Box, "Minecraft", "Minecraft"],
  philosophy: [Orbit, "Triết học", "Philosophy"],
  life: [Coffee, "Đời thường", "Everyday"],
  literature: [Feather, "Văn học", "Literature"],
  design: [Palette, "Thiết kế", "Design"],
};

function groups(entry) {
  const ids = [];
  if (entry.topics.includes("minecraft") || entry.topics.includes("bedrock")) ids.push("minecraft");
  if (entry.category === "technology" || entry.topics.includes("programming")) ids.push("code");
  if (["education", "personal"].includes(entry.category)) ids.push("life");
  if (["literature", "philosophy", "design"].includes(entry.category)) ids.push(entry.category);
  return ids.length ? ids : ["life"];
}

function Book({ entry, en, compact, eager, section }) {
  const primary = section === "all" ? groups(entry)[0] : section;
  const [Icon, vi, english] = sections[primary];
  const date = entry.date.split("-").reverse().join(".");
  return <a className="book" href={entry.url}>
    <div className="cover">
      <img src={"/assets/images/shelf/" + entry.cover + ".webp"} alt="" loading={eager ? "eager" : "lazy"} />
    </div>
    <div className="book-copy">
      <div className="book-meta">
        <span data-group={primary}><Icon size={15}/>{en ? english : vi}</span>
        <time dateTime={entry.date}>{date}</time>
        <span><Clock3 size={14}/>{entry.minutes} {en ? "min" : "phút"}</span>
      </div>
      <h2>{entry.title}</h2>
      {!compact && <p>{entry.description}</p>}
    </div>
    {compact && <ArrowRight className="book-arrow" size={20}/>}
  </a>;
}

function DrawBook({ en, books }) {
  const [book, setBook] = useState(null);
  const draw = () => {
    const options = books.filter((item) => item !== book);
    setBook(options[Math.floor(Math.random() * options.length)] || books[0]);
  };
  return <Dialog>
    <DialogTrigger asChild>
      <Button className="draw-button" onClick={draw}><Dice5 size={19}/>{en ? "Pick a random post" : "Đọc ngẫu nhiên"}</Button>
    </DialogTrigger>
    {book && <DialogContent className="draw-panel" closeLabel={en ? "Close" : "Đóng"}>
      <div key={book.url} className="drawn" aria-live="polite">
        <img src={"/assets/images/shelf/" + book.cover + ".webp"} alt=""/>
        <DialogTitle>{book.title}</DialogTitle>
        <DialogDescription>{book.description}</DialogDescription>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild className="draw-button"><a href={book.url}><BookOpen size={17}/>{en ? "Read" : "Đọc bài"}</a></Button>
        {books.length > 1 && <Button variant="ghost" onClick={draw}><Shuffle size={17}/>{en ? "Draw again" : "Rút bài khác"}</Button>}
      </div>
    </DialogContent>}
  </Dialog>;
}

function IllustratedShelf({ en, select }) {
  return <div className="illustration">
    <img src="/assets/images/shelf/shelf.webp" alt="" fetchPriority="high"/>
    <Tooltip.Provider delayDuration={140}>
      {["life", "literature", "code", "philosophy", "minecraft", "design"].map((id) => {
        const label = sections[id][en ? 2 : 1];
        return <Tooltip.Root key={id}>
          <Tooltip.Trigger asChild>
            <button type="button" aria-label={(en ? "Browse " : "Xem bài về ") + label}
              onClick={() => select(id)} />
          </Tooltip.Trigger>
          <Tooltip.Portal><Tooltip.Content className="shelf-tip" sideOffset={2}>
            {label}<Tooltip.Arrow/>
          </Tooltip.Content></Tooltip.Portal>
        </Tooltip.Root>;
      })}
    </Tooltip.Provider>
  </div>;
}

function DisplayControls({ en, order, sort, view, change }) {
  const labels = en ? ["Shelf order", "Newest", "Oldest", "Quick reads"] : ["Trên kệ", "Mới nhất", "Cũ nhất", "Đọc nhanh"];
  return <div className="view-controls">
    <FilterSelect compact label={en ? "Sort by" : "Sắp xếp"} value={order} onChange={sort}
      options={labels.map((label, i) => ({ label, value: String(i) }))} />
    <ToggleGroup.Root type="single" value={view} onValueChange={(v) => v && change(v)} aria-label={en ? "View" : "Kiểu xem"}>
      <ToggleGroup.Item value="grid" aria-label={en ? "Grid" : "Dạng lưới"}><LayoutGrid size={18}/></ToggleGroup.Item>
      <ToggleGroup.Item value="list" aria-label={en ? "List" : "Danh sách"}><List size={20}/></ToggleGroup.Item>
    </ToggleGroup.Root>
  </div>;
}

export default function Shelf({ entries, notes, locale }) {
  const en = locale === "en";
  const [section, select] = useState("all");
  const [order, sort] = useState("0");
  const [view, change] = useState("grid");
  const reduced = useReducedMotion();
  const books = entries.filter((entry) => section === "all" || groups(entry).includes(section));
  if (order === "3") books.sort((a,b) => a.minutes - b.minutes);
  else if (order !== "0") books.sort((a,b) => (order === "1" ? -1 : 1) * a.date.localeCompare(b.date));

  function pick(id) {
    select(id);
    const tab = document.querySelector('[data-topic="' + id + '"]');
    tab.focus({ preventScroll: true });
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "instant" : "smooth" });
  }
  return <MotionConfig reducedMotion="user">
    <main id="main" className="shell">
      <div className="shelf-intro">
        <div>
          <h1>{en ? "My " : "Kệ của "}<span>{en ? "shelf" : "mình"}<svg viewBox="0 0 180 13" aria-hidden="true">
            <path d="M3 10Q69 -4 176 7Q181 10 174 10Q79 5 6 13Q0 13 3 10Z"/>
          </svg></span>.</h1>
          <p>{en ? "I’m NhanAZ. This is where I keep my notes on code, Minecraft, philosophy and ordinary days." :
            "Mình là NhanAZ. Đây là nơi mình cất\u00a0lại chuyện code, Minecraft, triết\u00a0học và những ngày bình\u00a0thường."}</p>
          <DrawBook en={en} books={books}/>
        </div>
        <IllustratedShelf en={en} select={pick}/>
      </div>
      <Tabs value={section} onValueChange={select}>
        <div className="shelf-tools">
          <TabsList aria-label={en ? "Topics" : "Chủ đề"} className="shelf-tabs">
            {Object.entries(sections).map(([id, [Icon, vi, english]]) =>
              <TabsTrigger key={id} active={section === id} value={id} data-topic={id}>
                <Icon size={17}/>{en ? english : vi}
              </TabsTrigger>)}
          </TabsList>
          <DisplayControls {...{ en, order, sort, view, change }}/>
        </div>
        <TabsContent key={section} value={section} className={"books " + view}>
          {books.map((entry, i) => <motion.article key={entry.url} layout={reduced ? false : "position"}
            transition={{ type: "spring", stiffness: 360, damping: 35 }}>
            <Book entry={entry} en={en} compact={view === "list"} eager={i < 3} section={section}/>
          </motion.article>)}
        </TabsContent>
      </Tabs>
      <div className="shelf-notes">
        {notes.slice(0,4).map((html,i) => <details key={i}>
          <summary>{(en ? ["About this shelf", "Behind the projects", "Milestones", "How I write"] :
            ["Đôi lời về chiếc kệ", "Chuyện sau dự án", "Dấu mốc", "Chuyện viết"])[i]}</summary>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </details>)}
        <section id="quick-answers" dangerouslySetInnerHTML={{ __html: notes[4] }}/>
      </div>
    </main>
  </MotionConfig>;
}
