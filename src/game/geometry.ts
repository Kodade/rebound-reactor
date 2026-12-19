// Signed shortest turn, in radians, from the shield center to a contact.
export function angleDelta(contact: number, center: number) {
  const delta = contact - center
  return Math.atan2(Math.sin(delta), Math.cos(delta))
}
