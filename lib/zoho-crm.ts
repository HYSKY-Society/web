// Zoho is no longer connected (Dec 2026): these tables keep the details imported earlier,
// and member/admin edits in Connect now take priority. Nothing here calls Zoho.
import { eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { zohoPendingProfileDetails, zohoProfileDetails } from '@/lib/schema'

export type ZohoProfileData = {
  emails: string[]
  phoneNumbers: string[]
  accountName: string | null
  jobTitle: string | null
  companyWebsite: string | null
  companyWhatWeDo: string | null
  accountCity: string | null
  accountState: string | null
  accountCountry: string | null
  contactCity: string | null
  contactState: string | null
  contactCountry: string | null
  syncedAt: Date
}

let zohoTableReady: Promise<void> | null = null

export async function ensureZohoProfileDetailsTable() {
  if (!zohoTableReady) {
    zohoTableReady = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS zoho_profile_details (
          user_id text PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          zoho_contact_id text NOT NULL,
          contact_name text,
          emails text DEFAULT '[]' NOT NULL,
          phone_numbers text DEFAULT '[]' NOT NULL,
          account_id text,
          account_name text,
          job_title text,
          company_website text,
          company_what_we_do text,
          account_industry text,
          account_city text,
          account_state text,
          account_country text,
          contact_city text,
          contact_state text,
          contact_country text,
          synced_at timestamp with time zone DEFAULT now() NOT NULL
        )
      `)
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS zoho_pending_profile_details (
          email text PRIMARY KEY NOT NULL,
          zoho_contact_id text NOT NULL,
          contact_name text,
          emails text DEFAULT '[]' NOT NULL,
          phone_numbers text DEFAULT '[]' NOT NULL,
          account_id text,
          account_name text,
          job_title text,
          company_website text,
          company_what_we_do text,
          account_industry text,
          account_city text,
          account_state text,
          account_country text,
          contact_city text,
          contact_state text,
          contact_country text,
          synced_at timestamp with time zone DEFAULT now() NOT NULL
        )
      `)
      await db.execute(sql`
        ALTER TABLE zoho_profile_details
          ADD COLUMN IF NOT EXISTS contact_name text,
          ADD COLUMN IF NOT EXISTS account_industry text,
          ADD COLUMN IF NOT EXISTS account_city text,
          ADD COLUMN IF NOT EXISTS account_state text,
          ADD COLUMN IF NOT EXISTS account_country text,
          ADD COLUMN IF NOT EXISTS contact_city text,
          ADD COLUMN IF NOT EXISTS contact_state text,
          ADD COLUMN IF NOT EXISTS contact_country text
      `)
      await db.execute(sql`
        ALTER TABLE zoho_pending_profile_details
          ADD COLUMN IF NOT EXISTS contact_name text,
          ADD COLUMN IF NOT EXISTS account_industry text,
          ADD COLUMN IF NOT EXISTS account_city text,
          ADD COLUMN IF NOT EXISTS account_state text,
          ADD COLUMN IF NOT EXISTS account_country text,
          ADD COLUMN IF NOT EXISTS contact_city text,
          ADD COLUMN IF NOT EXISTS contact_state text,
          ADD COLUMN IF NOT EXISTS contact_country text
      `)
    })().catch((error) => {
      zohoTableReady = null
      throw error
    })
  }
  return zohoTableReady
}

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function profileDataFromRow(row: {
  emails: string
  phoneNumbers: string
  accountName: string | null
  jobTitle: string | null
  companyWebsite: string | null
  companyWhatWeDo: string | null
  accountCity: string | null
  accountState: string | null
  accountCountry: string | null
  contactCity: string | null
  contactState: string | null
  contactCountry: string | null
  syncedAt: Date
}): ZohoProfileData {
  return {
    emails: parseStringArray(row.emails),
    phoneNumbers: parseStringArray(row.phoneNumbers),
    accountName: row.accountName,
    jobTitle: row.jobTitle,
    companyWebsite: row.companyWebsite,
    companyWhatWeDo: row.companyWhatWeDo,
    accountCity: row.accountCity,
    accountState: row.accountState,
    accountCountry: row.accountCountry,
    contactCity: row.contactCity,
    contactState: row.contactState,
    contactCountry: row.contactCountry,
    syncedAt: row.syncedAt,
  }
}

export async function getZohoProfileDetails(userId: string, memberEmail?: string): Promise<ZohoProfileData | null> {
  await ensureZohoProfileDetailsTable()
  if (userId.startsWith('pending-') || userId.startsWith('pending:')) {
    if (!memberEmail) return null
    const row = await db.query.zohoPendingProfileDetails.findFirst({
      where: eq(zohoPendingProfileDetails.email, memberEmail.trim().toLowerCase()),
    })
    return row ? profileDataFromRow(row) : null
  }

  const row = await db.query.zohoProfileDetails.findFirst({
    where: eq(zohoProfileDetails.userId, userId),
  })
  return row ? profileDataFromRow(row) : null
}

export async function claimPendingZohoProfile(email: string, userId: string) {
  const normalizedEmail = email.trim().toLowerCase()
  await ensureZohoProfileDetailsTable()
  const pending = await db.query.zohoPendingProfileDetails.findFirst({
    where: eq(zohoPendingProfileDetails.email, normalizedEmail),
  })
  if (!pending) return

  await db.insert(zohoProfileDetails)
    .values({
      userId,
      zohoContactId: pending.zohoContactId,
      contactName: pending.contactName,
      emails: pending.emails,
      phoneNumbers: pending.phoneNumbers,
      accountId: pending.accountId,
      accountName: pending.accountName,
      jobTitle: pending.jobTitle,
      companyWebsite: pending.companyWebsite,
      companyWhatWeDo: pending.companyWhatWeDo,
      accountIndustry: pending.accountIndustry,
      accountCity: pending.accountCity,
      accountState: pending.accountState,
      accountCountry: pending.accountCountry,
      contactCity: pending.contactCity,
      contactState: pending.contactState,
      contactCountry: pending.contactCountry,
      syncedAt: pending.syncedAt,
    })
    .onConflictDoUpdate({
      target: zohoProfileDetails.userId,
      set: {
        zohoContactId: pending.zohoContactId,
        contactName: pending.contactName,
        emails: pending.emails,
        phoneNumbers: pending.phoneNumbers,
        accountId: pending.accountId,
        accountName: pending.accountName,
        jobTitle: pending.jobTitle,
        companyWebsite: pending.companyWebsite,
        companyWhatWeDo: pending.companyWhatWeDo,
        accountIndustry: pending.accountIndustry,
        accountCity: pending.accountCity,
        accountState: pending.accountState,
        accountCountry: pending.accountCountry,
        contactCity: pending.contactCity,
        contactState: pending.contactState,
        contactCountry: pending.contactCountry,
        syncedAt: pending.syncedAt,
      },
    })
  await db.delete(zohoPendingProfileDetails).where(eq(zohoPendingProfileDetails.email, normalizedEmail))
}
