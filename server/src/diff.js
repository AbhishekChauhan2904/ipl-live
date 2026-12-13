export const FIELDS = [
  "name",
  "short",
  "captain",
  "headCoach",
  "homeGround",
  "titles",
  "wins",
  "losses",
  "points",
];
// Turn a change-stream `updatedFields` object into [{field,value}] (one entry per tracked field)
export const changesFromUpdate = (updated = {}) =>
  FIELDS.filter((f) => f in updated).map((field) => ({
    field,
    value: updated[field],
  }));
// Field-level subscriptions: empty `fields` = follow everything
export const filterForSub = (changes, sub) =>
  !sub.fields || sub.fields.length === 0
    ? changes
    : changes.filter((c) => sub.fields.includes(c.field));
