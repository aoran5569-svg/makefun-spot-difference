// Level definitions: four scenes of rising difficulty. Each difference has a
// centre and a click radius in the shared 600x500 scene space, plus a label
// the win screen reads back ("the seagull flew away").

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Morning',
    tagline: 'A sleepy fishing town wakes up — almost the same twice.',
    time: 150,
    hints: 3,
    accent: '#e4572e',
    differences: [
      { id: 'd1', x: 508, y: 282, r: 50, label: 'The lighthouse bands turned teal' },
      { id: 'd2', x: 168, y: 348, r: 44, label: 'The big sail turned sunny yellow' },
      { id: 'd3', x: 245, y: 192, r: 44, label: 'A rooftop changed colour' },
      { id: 'd4', x: 466, y: 392, r: 36, label: 'The seagull flew away' },
      { id: 'd5', x: 248, y: 404, r: 46, label: 'The ice-cream umbrella went mint' },
    ],
  },
  {
    id: 'camp',
    name: 'Forest Camp',
    tagline: 'Dusk, fireflies, and one owl who may not stay for dinner.',
    time: 150,
    hints: 3,
    accent: '#f28c3c',
    differences: [
      { id: 'd1', x: 508, y: 76, r: 42, label: 'The crescent moon became full' },
      { id: 'd2', x: 196, y: 430, r: 42, label: 'The tent door was left open' },
      { id: 'd3', x: 522, y: 234, r: 38, label: 'The owl left its branch' },
      { id: 'd4', x: 300, y: 184, r: 32, label: 'One string light turned ice blue' },
      { id: 'd5', x: 132, y: 468, r: 36, label: 'A big mushroom joined the cluster' },
      { id: 'd6', x: 309, y: 456, r: 36, label: 'The backpack changed colour' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Lanterns, steam and a cat who owns the fan stall.',
    time: 165,
    hints: 3,
    accent: '#ef6f9c',
    differences: [
      { id: 'd1', x: 302, y: 261, r: 36, label: 'The stall sign swapped star for heart' },
      { id: 'd2', x: 82, y: 338, r: 42, label: 'The oranges became green apples' },
      { id: 'd3', x: 452, y: 108, r: 38, label: 'A lantern turned teal' },
      { id: 'd4', x: 508, y: 336, r: 38, label: 'The market cat wandered off' },
      { id: 'd5', x: 487, y: 250, r: 46, label: 'The fan-stall awning changed colour' },
      { id: 'd6', x: 348, y: 308, r: 36, label: 'The soup stopped steaming' },
      { id: 'd7', x: 126, y: 168, r: 30, label: 'A window upstairs went dark' },
    ],
  },
  {
    id: 'observatory',
    name: 'Starlight Observatory',
    tagline: 'The final hunt: rings, portholes and one extra star.',
    time: 180,
    hints: 3,
    accent: '#7fb2f0',
    differences: [
      { id: 'd1', x: 484, y: 96, r: 54, label: 'The planet lost its ring' },
      { id: 'd2', x: 232, y: 300, r: 50, label: 'The telescope swung to a new target' },
      { id: 'd3', x: 368, y: 158, r: 46, label: 'The satellite panels turned orange' },
      { id: 'd4', x: 92, y: 312, r: 32, label: 'The rocket gained a porthole' },
      { id: 'd5', x: 464, y: 415, r: 32, label: 'A cottage window went dark' },
      { id: 'd6', x: 214, y: 140, r: 34, label: 'A new star joined the constellation' },
      { id: 'd7', x: 538, y: 392, r: 48, label: 'The dish tilted the other way' },
    ],
  },
];
