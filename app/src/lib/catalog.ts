import type { Category, TeamFunction } from './types'

/** Every company and product here is invented. */
export interface Product {
  id: string
  name: string
  category: Category
  price: number
  annualPrice: number
  minSeats: number
  trialDays: number
  sso: boolean
  /** Which kinds of team it is made for. Empty means everyone. */
  teams: TeamFunction[]
  tagline: string
  does: string[]
  notFor: string
}

const p = (
  id: string, name: string, category: Category, price: number, annualPrice: number, minSeats: number,
  trialDays: number, sso: boolean, teams: TeamFunction[], tagline: string, does: string[], notFor: string,
): Product => ({ id, name, category, price, annualPrice, minSeats, trialDays, sso, teams, tagline, does, notFor })

export const CATALOG: Product[] = [
  p('forgewren', 'Forgewren', 'Coding', 24, 20, 1, 14, true, ['Engineering'], 'Writes and reviews code inside the editor.', ['Completes code as you type', 'Reviews pull requests and explains each comment', 'Writes tests for changed files'], 'Teams that cannot send source code to an outside service.'),
  p('commitmoss', 'Commitmoss', 'Coding', 15, 12, 1, 7, false, ['Engineering'], 'A lighter coding assistant for small codebases.', ['Completes code as you type', 'Drafts commit messages and changelogs', 'Answers questions about one repository at a time'], 'Large codebases split across many repositories.'),
  p('draftpine', 'Draftpine', 'Writing', 12, 10, 1, 14, true, [], 'Drafts and edits everyday business writing.', ['Turns notes into a first draft', 'Rewrites to match your style guide', 'Checks facts against files you attach'], 'Long technical manuals.'),
  p('quillbarrow', 'Quillbarrow', 'Writing', 18, 15, 3, 14, true, ['Marketing'], 'Plans and writes campaign content.', ['Builds a content calendar from a brief', 'Writes posts, emails and landing page copy', 'Keeps one brand voice across writers'], 'Teams that only need quick edits.'),
  p('huddlefern', 'Huddlefern', 'Meetings', 10, 8, 1, 30, true, [], 'Takes meeting notes and tracks follow-ups.', ['Transcribes and summarizes calls', 'Lists decisions and owners', 'Reminds owners before the next meeting'], 'Rooms where recording is not allowed.'),
  p('minutewick', 'Minutewick', 'Meetings', 16, 13, 5, 14, true, ['Sales'], 'Meeting notes built around customer calls.', ['Transcribes calls and tags objections', 'Drafts a follow-up email', 'Scores talk time for each speaker'], 'Internal stand-ups and one-to-ones.'),
  p('replyloam', 'Replyloam', 'Support', 35, 29, 2, 14, true, ['Support'], 'Drafts support replies from your help center.', ['Suggests a reply with its source', 'Sorts tickets by topic and urgency', 'Finds gaps in your help articles'], 'Teams without written help content.'),
  p('deskheron', 'Deskheron', 'Support', 28, 24, 5, 0, false, ['Support'], 'Answers common questions before they reach your team.', ['Replies to repeat questions by chat', 'Hands over to a person with a summary', 'Reports what it could not answer'], 'Products with mostly unique, technical tickets.'),
  p('pipewren', 'Pipewren', 'Sales', 32, 27, 3, 14, true, ['Sales'], 'Keeps the sales pipeline current without manual entry.', ['Updates deal stages from email and calls', 'Flags deals that have gone quiet', 'Writes a weekly pipeline summary'], 'Teams with fewer than ten open deals.'),
  p('dealmoss', 'Dealmoss', 'Sales', 21, 18, 1, 14, false, ['Sales'], 'A small sales assistant for short deal cycles.', ['Researches a prospect before a call', 'Drafts follow-ups in your tone', 'Builds quotes from templates'], 'Complex deals with many stakeholders.'),
  p('sourcelark', 'Sourcelark', 'Research', 20, 17, 1, 7, true, ['Operations', 'Marketing'], 'Answers research questions with linked sources.', ['Reads long reports and extracts tables', 'Compares claims across sources', 'Saves findings to shared collections'], 'Quick lookups a search engine can handle.'),
  p('footnotter', 'Footnotter', 'Research', 14, 11, 1, 14, false, ['Operations', 'Marketing'], 'Summarizes documents and keeps the citations.', ['Summarizes files up to 300 pages', 'Links each sentence to its page', 'Exports a source list'], 'Research on the open web.'),
  p('canvasgrouse', 'Canvasgrouse', 'Design', 22, 18, 1, 14, true, ['Design'], 'Turns rough sketches into editable screens.', ['Generates layouts from a sketch or brief', 'Applies your component library', 'Prepares specs for developers'], 'Print and packaging work.'),
  p('sketchmoor', 'Sketchmoor', 'Design', 15, 12, 1, 7, false, ['Design', 'Marketing'], 'Makes on-brand images and simple graphics.', ['Generates images from a brand kit', 'Resizes one design for every channel', 'Removes and replaces backgrounds'], 'Product interface design.'),
  p('chartloam', 'Chartloam', 'Data', 26, 22, 3, 14, true, ['Operations', 'Engineering'], 'Ask questions of your own tables in plain language.', ['Writes a query and shows it to you', 'Builds shared dashboards', 'Explains sudden changes in a metric'], 'Teams without a database or warehouse.'),
  p('querybramble', 'Querybramble', 'Data', 19, 16, 1, 14, false, ['Operations'], 'Cleans and analyzes spreadsheets.', ['Finds and fixes messy rows', 'Suggests formulas and charts', 'Repeats a cleanup on new files'], 'Data that changes by the minute.'),
  p('taskthistle', 'Taskthistle', 'Automation', 17, 14, 1, 14, false, ['Operations'], 'Automates repeat work from a written description.', ['Builds a workflow from plain steps', 'Asks for approval before risky steps', 'Logs every run'], 'Workflows that need custom code.'),
  p('relayfinch', 'Relayfinch', 'Automation', 25, 21, 5, 14, true, ['Operations', 'Engineering'], 'Connects your apps and handles handoffs between them.', ['Moves data between apps on a trigger', 'Retries failed steps and reports them', 'Lets developers add custom steps'], 'One or two simple automations.'),
]

export const productById = (id: string) => CATALOG.find((x) => x.id === id)
