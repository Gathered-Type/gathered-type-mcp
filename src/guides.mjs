// Instructions are reviewed separately from the generated launcher facts.
import references from './references.json' with {type:'json'};

export const names={
  blog:'Blog',shop:'Shop & POS',marketing:'Marketing',insights:'Insights',
  'daily-devotional':'Daily Devotional',sastra:'Planner (Sastra)',
};
export const repository=app=>'https://github.com/Gathered-Type/'+(app==='sastra'?'sastra':'gathered-type-'+app);
export const buildFiles=['AGENTS.md','setup/README.md','README.md','setup.mjs','setup/runner.mjs'];

export const guides={
  blog:{
    preview:'Create a local Payload administrator and a sample article with two headings. Preview the article and its entry on the homepage.',
    appearance:'In Payload open Settings → Site Settings → Reader theme. Try Reading Room for a progress indicator and text sizing or Clear for a simple list. An uploaded logo replaces the text masthead.',
    language:'Choose one primary reader language before building. NEXT_PUBLIC_SITE_LOCALE controls the reader and PAYLOAD_ADMIN_LANGUAGE controls the editor. Try en, km, es or ar in the demo.',
    workflow:'Use Homepage Settings → Featured Posts to order published articles. Site Settings → Reader features controls reading time, photos and newsletter forms. Look under Post Settings for comments and related stories.',
    check:'Check the home page, a long article and a direct link on a phone. A theme change can take time to appear behind a cache.',
    issue:'If the wrong story leads, verify that the first featured post is published. The latest published article can fill in when none of the selections are public.',
    docs:['docs/reader-themes.md','docs/localization.md','src/globals/SiteSettings.ts'],
  },
  shop:{
    preview:'Have the owner sign in to Staff privately. Create a sample book and use mock checkout. Inspect the receipt in local Mailpit.',
    appearance:'Staff can edit contact and receipt details. For the storefront and POS names or icons, inspect src/site-pack/defaults.json and src/site-pack/assets/ on a local branch. Rebuild POS release assets.',
    language:'For a Spanish demo, enable SHOP_STOREFRONT_LOCALES=es and open /es. Review the commerce channel and the translated storefront listing under Titles & details. Staff and POS language preferences are independent.',
    workflow:'Start in Staff → Catalog → New book. Check Language & shops, the edition title and availability. Staff → Settings → Storefront controls donation wording and whether free downloads require newsletter signup.',
    check:'Check a product URL, cart total, mock receipt and keyboard navigation. Verify inventory is shared across translations of one edition.',
    issue:'For a missing book, compare its selected shops and language channel with the storefront. For a missing download, check Free downloads, email delivery and the 48-hour confirmation window. Never retry a real charge.',
    docs:['README.md','docs/languages.md','src/server/storefront-localization.ts'],
  },
  marketing:{
    preview:'Open /admin/ and create the local owner account. Upload outputs/gathered-type-source.zip under Design & branding. Keep mail in Mailpit and save a draft book page.',
    appearance:'In /admin/ choose Create a landing page → Book page. Try Showcase with a sample title, a licensed cover and one edition. Review the layout as a draft before publishing.',
    language:'Studio Home → Studio language is per browser. For a public signup use Form language or Edit signup details. Review existing consent text separately. The publication language is a separate setting.',
    workflow:'Prepare a draft with a single edition and a link to the store. Preview the signup form and review destination, consent copy, and the confirmation message. Leave sending off.',
    check:'Preview on a narrow phone and check the cover, store destination, form language and event time zone. Use only a test inbox locally.',
    issue:'For a layout mismatch, check the active publication theme and preview the saved draft. For a missing newsletter, check Mailgun or the optional Gathered Type SES Bridge. Transactional email uses separate SMTP settings.',
    docs:['README.md','docs/localization.md','page-studio/public/book-pages.mjs','page-studio/public/studio-language.mjs'],
  },
  insights:{
    preview:'Have the owner sign in locally. Verify the organization and open Sources. Leave COLLECT_SCHEDULE=off and provider credentials blank. An empty history is expected.',
    appearance:'Try INSIGHTS_ORGANIZATION, INSIGHTS_NAME and INSIGHTS_INITIALS in the local environment. Put trusted artwork in public/branding/ and restart. Check the image includes those files before proposing a hosted change.',
    language:'Start the local trial with --locale=es or --locale=en. Consult locales/README.md for additional catalogs. Keep the report time zone consistent when comparing periods.',
    workflow:'Under Sources, check one property and its allowed source. Compare a single reporting day with the same period, time zone and measure in the source. Use made-up figures for local tests.',
    check:'Verify the sign-in page, report heading and exported graphic. Check empty periods and a day with zero activity separately.',
    issue:'For a gap, check Sources, last collection, property selection and INSIGHTS_REPORT_TIME_ZONE. A changed source ID can hide history. Preserve existing IDs and avoid enabling collection as a test.',
    docs:['README.md','locales/README.md','src/data/infographic.ts','src/config/identity.ts'],
  },
  'daily-devotional':{
    preview:'Choose the intended IANA time zone. Create a local Strapi administrator and publish an invented reading dated today in the local demo. Check the reader and calendar.',
    appearance:'In a local trial, set SITE_NAME, SITE_DESCRIPTION and SITE_LOGO in web/.env.local. Place a trusted logo in web/public/ and restart the reader.',
    language:'NEXT_PUBLIC_SITE_LOCALE selects reader messages and formatting (en or km). Set NEXT_PUBLIC_CONTENT_LOCALE separately for the authored language. Rebuild the reader when public settings change.',
    workflow:'Match SITE_TIMEZONE in both reader and CMS. Compare DatePublished with the intended day and the Publisher schedule. Test one invented reading across midnight in that zone.',
    check:'Check the dated link, today view, archive and audio controls on a phone. Confirm yesterday and tomorrow resolve to the intended dates.',
    issue:'Check whether the reading is published in Strapi and compare DatePublished with today in the site time zone. A Cloud probe covers both the reader and CMS and cannot identify the failing side.',
    docs:['docs/daily-devotional-setup.md','docs/localization.md','web/lib/site-config.ts'],
  },
  sastra:{
    preview:'Have the owner choose Create the first admin at /login in the local trial. Create a sample proposal without attachments. Trial files require separate storage. Mail stays in Mailpit.',
    appearance:'Search Settings → Workspace for branding and the workspace logo. Document logo can override it for new invoices and Excel quotations. Logo edits apply immediately.',
    language:'Review Workspace languages and timezone, then check the personal Profile timezone. Use an IANA zone. Test a dated task in each relevant view.',
    workflow:'Create a proposal for a sample book. Review its team and phases before activating delivery. A proposal stays out of active capacity and overdue totals. Use the separate Sastra connector for project data.',
    check:'Compare proposal and active views with invented tasks. Review visibility as a member before inviting anyone. Leave real projects and invoices alone.',
    issue:'For a missing setting, check the current role in Settings → Find a setting. For a missing deadline, confirm project status and team access before changing assignments.',
    docs:['content/help/settings.md','content/help/projects.md','content/help/tasks.md','components/settings/workspace-settings-form.tsx'],
  },
};

export function appGuide(app,task,topic) {
  if(!Object.hasOwn(guides,app))throw new Error('Choose a supported app.');
  const g=guides[app], repo=repository(app);
  const {revision,prerequisites,firstStart}=references[app];
  const source=path=>repo+'/blob/'+revision+'/'+path;
  const common={app:names[app],repository:repo,referenceRevision:revision,
    versionNote:'Verify settings and commands against the installed version. If it differs, review the linked changes before applying this guidance.',
    changesSinceReview:repo+'/compare/'+revision+'...main'};
  if(task==='build')return {...common,
    prerequisites,
    preparation:'Clone the public repository in a new private directory. Read AGENTS.md, README.md and setup/README.md. Ask before installing dependencies. Use invented data and keep local credentials private.',
    check:'node setup.mjs check',firstStart,
    verifyInAnotherTerminal:'node setup.mjs verify',preview:g.preview,acceptance:g.check,
    stop:'node setup.mjs stop',resume:'node setup.mjs start',
    onFailure:'Stop at a failed check. Preserve existing volumes and settings. Review the local error privately and share only a redacted symptom.',
    sources:buildFiles.map(source)};
  if(task==='customize')return {...common,topic,change:g[topic],test:g.check,
    prepare:'Record previous settings. Use a private preview with samples. For code, work on a branch, add a focused test and show the diff.',
    rollback:'Restore previous settings or revert only the local patch. Verify the same preview again.',
    hosted:'The owner controls live settings. For a hosted code change, draft a private support request with version, reproduction and test results for review.',
    sources:g.docs.map(source)};
  return {...common,check:g.issue,verify:g.check,sources:g.docs.map(source)};
}
