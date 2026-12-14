/**
 * Domain-ytimen julkinen API – sama koodi selaimessa ja Apps Scriptissä (TP-05).
 * scripts/build-core.mjs kääntää tämän tiedoston IIFE-muotoon globaaliksi `OkkuvaCore`
 * (apps-script/generated/Core.js). Ei Reactia, DOMia, Node-API:a, Date.now:ia eikä Intl:iä.
 */
export { CATALOG, CATALOG_VERSION, CATALOGS, PATH_IDS, PATH_LABELS, isPathId } from './catalog/catalog'
export type { Catalog, CatalogItem, CatalogItemId, PathId, PerformanceTier, UgcVideoCount } from './catalog/types'

export { DEFAULT_SELECTION, cloneSelection, deepEqual, defaultSelection } from './selection/defaults'
export { pathHasOkkuva, pathHasWebsite, project } from './selection/project'
export { normalize, toCount, type NormalizeNotice, type NormalizeResult } from './selection/normalize'
export {
  bundleStatus,
  checkShape,
  hasAnyService,
  hasOkkuvaService,
  validate,
  type BundleStatus,
  type SelectionError,
  type SelectionErrorCode,
  type ValidationResult,
} from './selection/validate'
export { CODEC_VERSION, OPEN_TARGETS, decodeSelection, encodeSelection, mergeActive, type DecodeResult, type OpenTarget } from './selection/codec'
export { describeSelection, pathSwitchDiff, restingItems, type DescribedItem } from './selection/describe'
export type { AddonKey, CollabChoice, CollabType, PaymentKey, Selection, WebsiteType } from './selection/types'

export { MINUS, NBSP, formatEuros, formatMonthly, formatOneTime, roundHalfUp, spokenEuros } from './pricing/money'
export { maxPerformanceFee, performanceFee, tierRanges, type PerformanceFeeResult, type TierRange } from './pricing/performanceFee'
export {
  COLLAB_LABELS,
  boostSaving,
  languagesLabel,
  price,
  ugcPackageEconomics,
  videosLabel,
  type ContingentVideo,
  type LineGroup,
  type PriceBreakdown,
  type PriceLine,
  type PriceNote,
} from './pricing/price'

export {
  BOOKING_RULES,
  MONTHS_NOMINATIVE,
  WEEKDAYS_LONG,
  WEEKDAYS_SHORT,
  addDays,
  addMonths,
  bookingWindow,
  daysInMonth,
  formatDateLong,
  formatDateNumeric,
  formatSlotLong,
  formatSlotShort,
  formatSlotSubject,
  formatTime,
  formatTimeRange,
  meetingEnd,
  meetingMinutesFor,
  monthStart,
  parseDate,
  startTimes,
  validateSlot,
  weekday,
  type BookingWindow,
  type Slot,
  type SlotErrorCode,
  type SlotValidation,
  type WindowDate,
} from './booking/booking'

export {
  CONTACT_TOPICS,
  CROCKFORD,
  FIELD_LIMITS,
  MAX_BODY_BYTES,
  REQUEST_SCHEMA,
  TOPIC_LABELS,
  cleanText,
  formatRequestId,
  isEmail,
  isRequestId,
  normalizeWebsite,
  parseEnvelope,
  sanitizeMeta,
  validateContact,
  validateContactMessage,
  type BookingContact,
  type ContactMessage,
  type ContactTopic,
  type FieldErrorCode,
  type FieldErrors,
  type RequestEnvelope,
  type RequestMeta,
} from './submission/submission'
