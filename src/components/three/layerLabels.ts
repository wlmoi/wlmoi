export type LayerId = 'lid' | 'die' | 'interposer' | 'substrate'

export const layerLabels: Array<{ id: LayerId, label: string, detail: string }> = [
  { id: 'lid', label: 'Heat spreader', detail: 'A metal lid that moves heat away from the die.' },
  { id: 'die', label: 'Silicon die', detail: 'The chip itself, where the logic and memory live.' },
  { id: 'interposer', label: 'Bumps and interposer', detail: 'Tiny solder bumps connect the die to the package.' },
  { id: 'substrate', label: 'Package substrate', detail: 'Routes signals out to the pads and pins.' },
]
