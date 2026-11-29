(() => {
  'use strict';

  const BounceArcade = (window.BounceArcade = window.BounceArcade || {});

  /**
   * Progressive stage definitions for Bounce Arcade.
   * Coordinate space: viewport height = 540, world width = 2240..2640.
   */
  BounceArcade.LEVELS = [
    {
      name: 'Level 1',
      subtitle: 'Terracotta Courtyard',
      width: 2240,
      spawn: { x: 90, y: 420 },
      gate: { x: 2100, y: 372, w: 56, h: 108 },
      platforms: [
        // Outer boundaries
        { x: 0, y: 0, w: 2240, h: 24 },
        { x: 0, y: 0, w: 24, h: 540 },
        { x: 2216, y: 0, w: 24, h: 540 },
        // Ground floor
        { x: 0, y: 480, w: 2240, h: 60 },
        // Brick corridors & steps
        { x: 280, y: 390, w: 180, h: 28 },
        { x: 540, y: 310, w: 200, h: 28 },
        { x: 840, y: 380, w: 160, h: 100 },
        { x: 1120, y: 270, w: 220, h: 28 },
        { x: 1460, y: 360, w: 180, h: 28 },
        { x: 1740, y: 270, w: 180, h: 28 }
      ],
      bouncers: [
        { x: 1020, y: 458, w: 80, h: 22 }
      ],
      spikes: [
        { x: 600, y: 456, w: 72, h: 24 },
        { x: 1360, y: 456, w: 72, h: 24 },
        { x: 1660, y: 456, w: 72, h: 24 }
      ],
      waters: [],
      rings: [
        { x: 210, y: 425, orientation: 'vertical' },
        { x: 370, y: 335, orientation: 'vertical' },
        { x: 640, y: 255, orientation: 'vertical' },
        { x: 920, y: 325, orientation: 'vertical' },
        { x: 1060, y: 310, orientation: 'horizontal' },
        { x: 1230, y: 215, orientation: 'vertical' },
        { x: 1550, y: 305, orientation: 'vertical' },
        { x: 1830, y: 215, orientation: 'vertical' }
      ]
    },
    {
      name: 'Level 2',
      subtitle: 'Spike Gauntlet',
      width: 2480,
      spawn: { x: 85, y: 420 },
      gate: { x: 2340, y: 232, w: 56, h: 108 },
      platforms: [
        { x: 0, y: 0, w: 2480, h: 24 },
        { x: 0, y: 0, w: 24, h: 540 },
        { x: 2456, y: 0, w: 24, h: 540 },
        { x: 0, y: 480, w: 460, h: 60 },
        { x: 560, y: 480, w: 440, h: 60 },
        { x: 1120, y: 480, w: 560, h: 60 },
        { x: 1800, y: 480, w: 680, h: 60 },
        // Elevated brick ledges & corridor
        { x: 260, y: 370, w: 150, h: 26 },
        { x: 470, y: 280, w: 170, h: 26 },
        { x: 740, y: 340, w: 180, h: 26 },
        { x: 1010, y: 240, w: 220, h: 26 },
        { x: 1330, y: 340, w: 200, h: 26 },
        { x: 1620, y: 240, w: 180, h: 26 },
        { x: 1940, y: 340, w: 540, h: 28 }
      ],
      bouncers: [
        { x: 465, y: 458, w: 88, h: 22 },
        { x: 1015, y: 458, w: 96, h: 22 },
        { x: 1700, y: 458, w: 90, h: 22 }
      ],
      spikes: [
        { x: 320, y: 456, w: 72, h: 24 },
        { x: 640, y: 456, w: 96, h: 24 },
        { x: 880, y: 456, w: 96, h: 24 },
        { x: 1220, y: 456, w: 120, h: 24 },
        { x: 1480, y: 456, w: 120, h: 24 },
        { x: 2060, y: 316, w: 72, h: 24 }
      ],
      waters: [],
      rings: [
        { x: 335, y: 315, orientation: 'vertical' },
        { x: 555, y: 225, orientation: 'vertical' },
        { x: 830, y: 285, orientation: 'vertical' },
        { x: 1060, y: 340, orientation: 'horizontal' },
        { x: 1120, y: 185, orientation: 'vertical' },
        { x: 1430, y: 285, orientation: 'vertical' },
        { x: 1710, y: 185, orientation: 'vertical' },
        { x: 2200, y: 285, orientation: 'vertical' }
      ]
    },
    {
      name: 'Level 3',
      subtitle: 'Sky Reservoir',
      width: 2640,
      spawn: { x: 85, y: 420 },
      gate: { x: 2500, y: 372, w: 56, h: 108 },
      platforms: [
        { x: 0, y: 0, w: 2640, h: 24 },
        { x: 0, y: 0, w: 24, h: 540 },
        { x: 2616, y: 0, w: 24, h: 540 },
        { x: 0, y: 480, w: 2640, h: 60 },
        // Basin walls & high bridges
        { x: 320, y: 330, w: 40, h: 150 },
        { x: 860, y: 300, w: 40, h: 180 },
        { x: 520, y: 170, w: 180, h: 26 },
        { x: 1040, y: 360, w: 160, h: 26 },
        { x: 1320, y: 250, w: 40, h: 230 },
        { x: 1860, y: 250, w: 40, h: 230 },
        { x: 1520, y: 160, w: 180, h: 26 },
        { x: 2040, y: 340, w: 160, h: 26 },
        { x: 2280, y: 250, w: 140, h: 26 }
      ],
      bouncers: [
        { x: 210, y: 458, w: 88, h: 22 },
        { x: 1210, y: 458, w: 90, h: 22 }
      ],
      spikes: [
        { x: 560, y: 456, w: 96, h: 24 },
        { x: 920, y: 456, w: 96, h: 24 },
        { x: 1560, y: 456, w: 120, h: 24 },
        { x: 2140, y: 456, w: 120, h: 24 }
      ],
      waters: [
        { x: 360, y: 240, w: 500, h: 240 },
        { x: 1360, y: 200, w: 500, h: 280 }
      ],
      rings: [
        { x: 255, y: 260, orientation: 'horizontal' },
        { x: 460, y: 340, orientation: 'vertical' },
        { x: 610, y: 115, orientation: 'vertical' },
        { x: 760, y: 340, orientation: 'vertical' },
        { x: 1120, y: 305, orientation: 'vertical' },
        { x: 1460, y: 310, orientation: 'vertical' },
        { x: 1610, y: 105, orientation: 'vertical' },
        { x: 1760, y: 310, orientation: 'vertical' },
        { x: 2120, y: 285, orientation: 'vertical' },
        { x: 2350, y: 195, orientation: 'vertical' }
      ]
    }
  ];
})();
