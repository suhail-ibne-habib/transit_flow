/** Client mirror of server standard layout: 10×4 (1A–10D). */
export const STANDARD_ROWS = 10
export const STANDARD_COLUMNS = ['A', 'B', 'C', 'D']
export const LAYOUT_STANDARD = 'standard'

export function generateStandardSeatIds() {
  const seats = []
  for (let row = 1; row <= STANDARD_ROWS; row += 1) {
    for (const col of STANDARD_COLUMNS) {
      seats.push(`${row}${col}`)
    }
  }
  return seats
}

export const STANDARD_SEAT_IDS = generateStandardSeatIds()

/** Rows as [left pair, right pair] for aisle rendering. */
export function getStandardSeatRows() {
  const rows = []
  for (let row = 1; row <= STANDARD_ROWS; row += 1) {
    rows.push({
      row,
      left: [`${row}A`, `${row}B`],
      right: [`${row}C`, `${row}D`],
    })
  }
  return rows
}
