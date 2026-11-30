// Original ink, in the registered 256 px portrait. Each pivot sits inside
// a cuff or elbow, away from the face. Keep hand-held objects on the hand.
export const collectionArmLayers = {
  alma: [
    // The map swings back as the nearer leg reaches forward. The clenched
    // hand counterbalances the map. The bag and its strap stay on the body.
    { pivot: [173, 120], swing: -8, front: true,
      polygon: [[169,115],[179,112],[184,107],[184,100],[182,97],[181,88],[192,81],[203,74],[216,66],[222,78],[231,89],[234,94],[226,105],[217,120],[204,122],[191,126],[189,123],[181,127],[172,129],[168,125]] },
    { pivot: [93, 93], swing: -10, front: false,
      polygon: [[85,90],[94,87],[101,93],[100,99],[94,110],[94,114],[98,119],[97,123],[96,125],[95,126],[94,128],[92,130],[91,132],[79,132],[74,128],[73,123],[76,117],[78,110],[82,103]] }
  ],
  basile: [
    // The nearer forepaw rocks its magnifying glass opposite the near leg.
    // The checked coat and the other paw overlap, so they remain together.
    { pivot: [205, 131], swing: -7, restAngle: 5.5, front: true,
      polygon: [[198,129],[199,123],[201,114],[202,106],[205,99],[208,96],[214,95],[215,93],[211,90],[208,82],[209,75],[211,70],[216,65],[225,63],[234,65],[238,72],[239,79],[236,87],[232,95],[225,97],[227,102],[229,103],[228,113],[224,121],[218,126],[216,130],[212,135],[205,138],[198,136]] }
  ],
  brune: [
    // Free gauntlet moves forward when the near boot trails; the shield
    // and its hidden supporting arm stay together.
    { pivot: [80, 113], swing: 10, front: true,
      polygon: [[67,112],[74,107],[83,105],[89,109],[93,115],[99,115],[104,120],[105,128],[99,135],[90,138],[84,136],[80,130],[76,125],[69,123],[66,119]] }
  ],
  juno: [
    // Raised hand and complete stick swing in opposition to the near leg.
    // The lower stick still rests on the drum skin.
    { pivot: [179, 105], swing: -9, restAngle: 4, front: true,
      polygon: [[174,99],[179,91],[184,81],[184,77],[180,69],[173,53],[171,49],[173,46],[177,46],[190,64],[193,63],[198,65],[202,72],[202,76],[206,83],[204,88],[200,87],[197,83],[193,88],[190,98],[185,107],[181,113],[177,113],[174,109]] }
  ],
  // Both hands grip a single translucent scarf. Keep its full arc intact.
  iona: [],
  zenith: [
    // Free, raised forearm opposes the near foot. The other hand crosses
    // the wing and remains on the wing artwork.
    { pivot: [164, 112], swing: -9, front: true,
      polygon: [[159,109],[163,106],[167,100],[170,94],[170,91],[167,84],[168,79],[173,76],[178,77],[183,84],[184,88],[180,96],[178,101],[174,110],[170,117],[165,121],[159,118],[157,115]] }
  ]
};
