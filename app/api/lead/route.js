import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { projects } from "../../data";

// Receives website form submissions and creates a Lead in Salesforce.
// Configure via environment variables (see .env.example). Until SALESFORCE_LEAD_URL
// is set, leads are only logged on the server and not stored anywhere.

const clean = (v, max = 120) => String(v ?? "").trim().slice(0, max);
const digits = (v) => String(v ?? "").replace(/[^\d]/g, "");
const fullNumber = (cc, num) => {
  const n = digits(num);
  return n ? `+${digits(cc)}${n}` : "";
};

// "2026-08-20" + "10:00 AM" -> "20/08/2026, 10:00 AM"
const visitDate = (date, time) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(date));
  if (!m) return "";
  const d = `${m[3]}/${m[2]}/${m[1]}`;
  return time ? `${d}, ${clean(time, 20)}` : d;
};

// "East Coimbatore - Sulur" -> "East"; "South West Bangalore - ..." -> "South West"
const localityOf = (location = "") => {
  const m = /^(North|South|East|West)(\s+(East|West))?\b/i.exec(location.trim());
  return m ? m[0].replace(/\s+/g, " ") : "";
};

const splitName = (name) => {
  const parts = clean(name).split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: "", last: parts[0] || "" };
  return { first: parts[0], last: parts.slice(1).join(" ") };
};

// ---- Email notification -------------------------------------------------
// Every submission is emailed to LEAD_EMAIL_TO (default below).
// Uses SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS when set (e.g. a Google Workspace
// mailbox with an app password); otherwise the server's local mail service on :25.
const LEAD_EMAIL_TO = process.env.LEAD_EMAIL_TO || "veerapandian@digilogy.co";
const LEAD_EMAIL_FROM = process.env.LEAD_EMAIL_FROM || process.env.SMTP_USER || "Casagrand NRI <noreply@cgproject.digilogy.dev>";

const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function mailTransport() {
  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT || 587);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
    });
  }
  return nodemailer.createTransport({ host: "127.0.0.1", port: 25, secure: false, ignoreTLS: true });
}

async function emailLead(rows, { name, email, subjectTag }) {
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0c182a">
<h2 style="margin:0 0 12px;color:#1d3256">New enquiry — Casagrand NRI website</h2>
<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;min-width:420px">
${rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="border:1px solid #dde3ee;background:#f4f7fb;font-weight:bold;white-space:nowrap">${esc(k)}</td><td style="border:1px solid #dde3ee">${esc(v)}</td></tr>`).join("\n")}
</table>
<p style="color:#6b7686;font-size:12px;margin-top:14px">Sent automatically from cgproject.digilogy.dev</p></div>`;
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
  await mailTransport().sendMail({
    from: LEAD_EMAIL_FROM,
    to: LEAD_EMAIL_TO,
    replyTo: email || undefined,
    subject: `New NRI enquiry${subjectTag ? ` — ${subjectTag}` : ""} — ${name}`,
    text,
    html,
  });
}

async function getAccessToken() {
  if (process.env.SALESFORCE_ACCESS_TOKEN) return process.env.SALESFORCE_ACCESS_TOKEN;
  const url = process.env.SALESFORCE_TOKEN_URL;
  if (!url || !process.env.SALESFORCE_CLIENT_ID) return "";
  const body = new URLSearchParams({
    client_id: process.env.SALESFORCE_CLIENT_ID,
    client_secret: process.env.SALESFORCE_CLIENT_SECRET || "",
  });
  if (process.env.SALESFORCE_USERNAME) {
    body.set("grant_type", "password");
    body.set("username", process.env.SALESFORCE_USERNAME);
    body.set("password", process.env.SALESFORCE_PASSWORD || "");
  } else {
    body.set("grant_type", "client_credentials");
  }
  const res = await fetch(url, { method: "POST", body, cache: "no-store" });
  if (!res.ok) throw new Error(`token ${res.status}`);
  return (await res.json()).access_token || "";
}

export async function POST(req) {
  let f;
  try {
    f = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad request" }, { status: 400 });
  }

  const { first, last } = splitName(f.name);
  const email = clean(f.email, 80);
  const mobile = fullNumber(f.phoneCountry, f.phone);
  if (!last || !email || !mobile) {
    return NextResponse.json({ ok: false, error: "missing fields" }, { status: 400 });
  }

  const project = projects.find((p) => p.name === clean(f.projectName));
  const utm = f.utm || {};

  const lead = {
    FirstName: first,
    LastName: last,
    Company: "Default",
    Email: email,
    Project_Interested__c: project ? `CG ${project.name}` : "",
    LeadSource: "Digital",
    Secondary_source__c: "Website",
    Tertiary_Source__c: "NRI Website",
    utm_campaign__c: clean(utm.utm_campaign),
    utm_content__c: clean(utm.utm_content),
    utm_medium__c: clean(utm.utm_medium),
    utm_source__c: clean(utm.utm_source),
    utm_term__c: clean(utm.utm_term),
    Locality_Preferred__c: project ? localityOf(project.location) : "",
    Preferred_Apartment_Type__c: project?.type || "",
    MobilePhone: mobile,
    WA_Digital_Number__c: fullNumber(f.whatsappCountry, f.whatsapp),
    Site_Visit_Date__c: visitDate(f.date, f.time),
    Zigment_Stage__c: "Site Visit Booked",
    BHK_Preference__c: clean(f.bhk, 10),
  };

  const rows = [
    ["Form", clean(f.form, 80) || "Enquiry"],
    ["Name", clean(f.name)],
    ["Email", email],
    ["Phone", mobile],
    ["WhatsApp", lead.WA_Digital_Number__c],
    ["Project", project ? `Casagrand ${project.name}` : ""],
    ["Location", project?.location || ""],
    ["Preferred visit (IST)", lead.Site_Visit_Date__c],
    ["UTM source", lead.utm_source__c],
    ["UTM medium", lead.utm_medium__c],
    ["UTM campaign", lead.utm_campaign__c],
    ["UTM content", lead.utm_content__c],
    ["UTM term", lead.utm_term__c],
    ["Page", clean(f.page, 200)],
    ["Submitted", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"],
  ];

  // Safety copy of every enquiry on the server (outside /public), one JSON per line.
  try {
    const dir = path.join(process.cwd(), "leads");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "leads.jsonl"), JSON.stringify(Object.fromEntries(rows)) + "\n");
  } catch (err) {
    console.error("[lead] could not save local copy:", err.message);
  }

  const [mail, sf] = await Promise.allSettled([
    emailLead(rows, { name: clean(f.name), email, subjectTag: project ? project.name : "" }),
    sendToSalesforce(lead),
  ]);
  const emailed = mail.status === "fulfilled";
  if (!emailed) console.error("[lead] email failed:", mail.reason?.message || mail.reason);
  const stored = sf.status === "fulfilled" ? sf.value : false;
  if (sf.status === "rejected") console.error("[lead] Salesforce failed:", sf.reason?.message || sf.reason);

  if (!emailed || stored !== true) {
    // backup copy of every lead that didn't reach both destinations (pm2 logs)
    console.log("[lead] LEAD", JSON.stringify(Object.fromEntries(rows.filter(([, v]) => v))));
  }
  // Only fail the form when nothing could take the lead at all:
  // email failed AND Salesforce is configured but rejected it.
  if (!emailed && sf.status === "rejected") {
    return NextResponse.json({ ok: false, emailed, stored: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true, emailed, stored });
}

// Returns true when stored, null when Salesforce isn't configured; throws on failure.
async function sendToSalesforce(lead) {
  const endpoint = process.env.SALESFORCE_LEAD_URL;
  if (!endpoint) return null;
  const token = await getAccessToken();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(lead),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Salesforce ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return true;
}
