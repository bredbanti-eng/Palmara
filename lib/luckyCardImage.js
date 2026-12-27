"use client";

import { UI } from "./productCopy";
import { getRashiName } from "./vedicKnowledge";

// Draws the Lucky Card as a 1080x1350 PNG (Instagram portrait size, so
// people can post or set it as wallpaper) and triggers a download.
export async function downloadLuckyCard({ name, card, lang = "en" }) {
  const u = UI[lang] || UI.en;
  try {
    await Promise.all([
      document.fonts.load('64px "Rozha One"'),
      document.fonts.load('600 40px "Mukta"'),
      document.fonts.load('400 30px "Mukta"'),
    ]);
  } catch {}

  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");

  const bg = g.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, H * 0.8);
  bg.addColorStop(0, "#4a0d16");
  bg.addColorStop(1, "#16070a");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.strokeStyle = "#d4a64a";
  g.lineWidth = 4;
  g.strokeRect(40, 40, W - 80, H - 80);
  g.lineWidth = 1.5;
  g.strokeRect(58, 58, W - 116, H - 116);

  g.textAlign = "center";
  g.fillStyle = "#d4a64a";
  g.font = '64px "Rozha One"';
  g.fillText("Palmara", W / 2, 150);
  g.fillStyle = "#f3e6cf";
  g.font = '600 44px "Mukta"';
  g.fillText(lang === "hi" ? "लकी कार्ड" : "Lucky Card", W / 2, 218);
  g.font = '400 32px "Mukta"';
  g.fillStyle = "#cdb48a";
  g.fillText(name || "", W / 2, 270);

  // colour swatch
  g.beginPath();
  g.arc(W / 2, 400, 82, 0, Math.PI * 2);
  g.fillStyle = card.hex;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = "#d4a64a";
  g.stroke();
  g.fillStyle = "#16070a";
  g.font = '64px "Rozha One"';
  g.fillText(String(card.number), W / 2, 422);

  g.font = '400 30px "Mukta"';
  g.fillStyle = "#cdb48a";
  g.fillText(`${u.lucky_from}: ${getRashiName(["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"].indexOf(card.signKey), lang)} · ${u.lucky_ruled} ${card.planet[lang]}`, W / 2, 540);

  const rows = [
    [u.lucky_colour, card.colour[lang]],
    [u.lucky_number, String(card.number)],
    [u.lucky_day, card.day[lang]],
    [u.lucky_gem, card.gem[lang]],
    [u.lucky_direction, card.direction[lang]],
  ];
  let y = 640;
  rows.forEach(([label, value]) => {
    g.strokeStyle = "rgba(212,166,74,0.35)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(140, y - 52);
    g.lineTo(W - 140, y - 52);
    g.stroke();
    g.textAlign = "left";
    g.fillStyle = "#cdb48a";
    g.font = '400 32px "Mukta"';
    g.fillText(label, 150, y);
    g.textAlign = "right";
    g.fillStyle = "#f3e6cf";
    g.font = '600 38px "Mukta"';
    g.fillText(value, W - 150, y);
    y += 110;
  });

  g.textAlign = "center";
  g.fillStyle = "#9c8463";
  g.font = '400 24px "Mukta"';
  wrap(g, u.lucky_note, W - 240).forEach((line, i) => g.fillText(line, W / 2, H - 150 + i * 32));
  g.fillStyle = "#d4a64a";
  g.font = '600 26px "Mukta"';
  g.fillText("palmara.in", W / 2, H - 78);

  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = "Palmara-lucky-card.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function wrap(g, text, max) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
