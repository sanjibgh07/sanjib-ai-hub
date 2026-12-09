"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { defaultSettings, mutate, profileById, profilesOf, userByEmail, type Settings, type User } from "@/lib/store";
import { hashPassword, newSalt, verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, createSession, destroySession, requireUser } from "@/lib/auth";
import { findReport } from "@/lib/catalog";
import { chargeCredits, refundCredits } from "@/lib/credits";
import { generateReport } from "@/lib/reports/generate";
import { saveStoredReport } from "@/lib/reports/store";
import { placeByName } from "@/lib/forecast";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

function str(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function signInAction(formData: FormData): Promise<void> {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  if (!email || !password) redirect("/login?error=missing");
  const user = userByEmail(email);
  if (!user || !verifyPassword(password, user.salt, user.passwordHash)) redirect("/login?error=invalid");
  const token = await createSession(user.id);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions);
  redirect("/app");
}

export async function signUpAction(formData: FormData): Promise<void> {
  const email = str(formData.get("email")).toLowerCase();
  const name = str(formData.get("name")) || email.split("@")[0];
  const password = str(formData.get("password"));
  if (!email.includes("@") || password.length < 8) redirect("/login?mode=signup&error=weak");
  if (userByEmail(email)) redirect("/login?mode=signup&error=exists");
  const salt = newSalt();
  const user: User = {
    id: crypto.randomUUID(),
    email,
    name,
    salt,
    passwordHash: hashPassword(password, salt),
    role: "seeker",
    createdAt: new Date().toISOString(),
    settings: { ...defaultSettings },
  };
  await mutate((db) => {
    db.users.push(user);
    db.ledger.push({ id: crypto.randomUUID(), userId: user.id, type: "grant", units: 7, reason: "Welcome credits", createdAt: new Date().toISOString() });
  });
  const token = await createSession(user.id);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions);
  redirect("/app");
}

export async function signOutAction(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  await destroySession(token);
  jar.delete(SESSION_COOKIE);
  redirect("/");
}

export async function saveSettingsAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const settings: Settings = {
    language: (str(formData.get("language")) || "en") as Settings["language"],
    theme: (str(formData.get("theme")) || "light") as Settings["theme"],
    chartStyle: (str(formData.get("chartStyle")) || "north") as Settings["chartStyle"],
    chartDivision: (str(formData.get("chartDivision")) || "d1") as Settings["chartDivision"],
    ayanamsa: (str(formData.get("ayanamsa")) || "lahiri") as Settings["ayanamsa"],
    textSize: (str(formData.get("textSize")) || "md") as Settings["textSize"],
    notifyOnAnswer: formData.get("notifyOnAnswer") === "on",
    appLock: formData.get("appLock") === "on",
    widgets: formData.get("widgets") === "on",
    emailDigest: formData.get("emailDigest") === "on",
  };
  await mutate((db) => {
    const row = db.users.find((item) => item.id === user.id);
    if (row) row.settings = settings;
  });
  revalidatePath("/app/settings");
  redirect("/app/settings?saved=1");
}

export async function addProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const name = str(formData.get("name"));
  const dateOfBirth = str(formData.get("dateOfBirth"));
  const timeOfBirth = str(formData.get("timeOfBirth")) || "12:00";
  const placeName = str(formData.get("place")) || "Mumbai, India";
  const city = placeByName(placeName);
  const latitude = Number(str(formData.get("latitude")) || city.latitude);
  const longitude = Number(str(formData.get("longitude")) || city.longitude);
  const timeZone = str(formData.get("timeZone")) || city.timeZone;
  if (!name || !dateOfBirth) redirect("/app/profiles/new?error=missing");
  await mutate((db) => {
    db.profiles.push({
      id: crypto.randomUUID(),
      userId: user.id,
      name,
      dateOfBirth,
      timeOfBirth: timeOfBirth.length === 5 ? `${timeOfBirth}:00` : timeOfBirth,
      place: { name: placeName, latitude, longitude, timeZone },
      gender: str(formData.get("gender")) || undefined,
      isDefault: db.profiles.filter((profile) => profile.userId === user.id).length === 0,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/app/profiles");
  redirect("/app/profiles");
}

export async function deleteProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = str(formData.get("id"));
  await mutate((db) => {
    db.profiles = db.profiles.filter((profile) => !(profile.userId === user.id && profile.id === id));
    db.charts = db.charts.filter((chart) => chart.profileId !== id);
  });
  revalidatePath("/app/profiles");
  redirect("/app/profiles");
}

export async function buyCreditsAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const units = Number(str(formData.get("units")));
  if (!Number.isFinite(units) || units <= 0) redirect("/app/credits?error=invalid");
  await mutate((db) => {
    db.ledger.push({
      id: crypto.randomUUID(),
      userId: user.id,
      type: "purchase",
      units,
      reason: `Credit pack · ${units}`,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/app/credits");
  redirect("/app/credits?bought=1");
}

export async function saveNoteAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const slug = str(formData.get("slug"));
  const body = str(formData.get("body"));
  if (!slug || !body) redirect(`/a/${slug}`);
  await mutate((db) => {
    db.notes.push({ id: crypto.randomUUID(), userId: user.id, slug, body, createdAt: new Date().toISOString() });
  });
  revalidatePath(`/a/${slug}`);
  redirect(`/a/${slug}?noted=1`);
}

export async function saveChartAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const profileId = str(formData.get("profileId"));
  const label = str(formData.get("label")) || "Saved chart";
  const style = (str(formData.get("style")) || "north") as "north" | "south";
  const division = (str(formData.get("division")) || "d1") as "d1" | "d9";
  const ayanamsa = (str(formData.get("ayanamsa")) || "lahiri") as "lahiri" | "kp" | "raman";
  await mutate((db) => {
    db.charts.push({ id: crypto.randomUUID(), userId: user.id, profileId, label, style, division, ayanamsa, createdAt: new Date().toISOString() });
  });
  revalidatePath("/app/charts");
  redirect("/app/charts");
}

export async function generateReportAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const slug = str(formData.get("slug"));
  const report = findReport(slug);
  if (!report || report.soon) redirect("/app/reports?error=unknown");

  const profileId = str(formData.get("profileId"));
  const partnerId = str(formData.get("partnerId"));
  const profiles = profilesOf(user.id);
  const profile = profiles.find((item) => item.id === profileId) ?? profiles[0];
  if (!profile) redirect("/app/profiles/new?next=report");

  const partner = partnerId ? profileById(user.id, partnerId) : undefined;

  const charge = await chargeCredits(user.id, "report", report.name, slug, report.credits);
  if (!charge.ok) redirect(`/app/reports/${slug}?error=credits`);

  let generated;
  try {
    generated = generateReport(profile, report, partner);
  } catch {
    await refundCredits(user.id, report.credits, `${report.name} failed`);
    redirect(`/app/reports/${slug}?error=engine`);
  }

  const id = crypto.randomUUID();
  saveStoredReport({
    id,
    userId: user.id,
    slug,
    title: report.name,
    profileName: profile.name,
    partnerName: partner?.name,
    createdAt: new Date().toISOString(),
    report: generated,
  });
  revalidatePath("/app/reports");
  redirect(`/app/reports/${slug}/${id}`);
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = str(formData.get("id"));
  const name = str(formData.get("name"));
  const makeDefault = formData.get("isDefault") === "on";
  await mutate((db) => {
    const profile = db.profiles.find((item) => item.userId === user.id && item.id === id);
    if (!profile) return;
    if (name) profile.name = name;
    if (makeDefault) {
      for (const item of db.profiles) if (item.userId === user.id) item.isDefault = item.id === id;
    }
  });
  revalidatePath("/app/profiles");
  redirect("/app/profiles");
}
