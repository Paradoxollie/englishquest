// A delivery has three decisions: identify the parcel, locate the recipient, report back.
window.RELAY_MISSIONS = [
  {
    level: 1, id: "a1-tictac", title: "Tic-tac",
    note: "Take the key to the clock tower.",
    objective: "Repérer un objet et sa destination dans une consigne courte.",
    parcel: "key", stop: "tower",
    parcelHint: "Dans « take the key », key désigne la clé à emporter.",
    stopHint: "Le groupe qui suit to donne la destination. Clock tower désigne la tour de l’horloge.",
    chunks: ["The key", "is at", "the clock tower."],
    modelFr: "La clé est à la tour de l’horloge.",
    takeaway: "Take … to … permet d’envoyer quelqu’un livrer un objet à un endroit précis."
  },
  {
    level: 1, id: "a1-petites-pousses", title: "Petites pousses",
    note: "These are seeds. Take them to the greenhouse.",
    objective: "Retrouver à quoi renvoie them dans une deuxième phrase.",
    parcel: "seeds", stop: "greenhouse",
    parcelHint: "Seeds signifie « graines ». Dans la phrase suivante, them reprend ces graines.",
    stopHint: "To the greenhouse indique où apporter les graines. Greenhouse signifie « serre ».",
    chunks: ["The seeds", "are in", "the greenhouse."],
    modelFr: "Les graines sont dans la serre.",
    takeaway: "Pour reprendre plusieurs objets déjà nommés après un verbe, on peut employer them."
  },
  {
    level: 1, id: "a1-premiere-antenne", title: "Le premier départ",
    note: "Pick up the map. Go to the radio station.",
    objective: "Suivre deux actions dans l’ordre où elles sont données.",
    parcel: "map", stop: "radio",
    parcelHint: "Pick up demande de prendre quelque chose. A map est une carte pour se repérer.",
    stopHint: "Après la première action, go to indique où aller. Ici, l’expression complète est radio station.",
    chunks: ["The map", "is now at", "the radio station."],
    modelFr: "La carte est maintenant à la station de radio.",
    takeaway: "Pick up annonce ce qu’il faut prendre. Go to annonce où il faut aller."
  },
  {
    level: 2, id: "a2-trajet", title: "D’un toit à l’autre", pickup: "radio",
    note: "Pick up the letter at the radio station. Take it to the workshop.",
    objective: "Distinguer le lieu de départ du lieu d’arrivée.",
    parcel: "letter", stop: "workshop",
    parcelHint: "Le mot letter désigne une lettre. It reprend ensuite ce même objet.",
    stopHint: "At the radio station situe le retrait. To the workshop indique le déplacement vers l’atelier.",
    chunks: ["I took", "the letter", "to the workshop."],
    modelFr: "J’ai apporté la lettre à l’atelier.",
    takeaway: "At situe une action. To introduit la destination d’un déplacement."
  },
  {
    level: 2, id: "a2-rouages", title: "Les aiguilles immobiles", pickup: "workshop",
    note: "The clock has stopped. The tools are at the workshop. Please bring them to the clock tower.",
    objective: "Relier un pronom pluriel au matériel demandé.",
    parcel: "tools", stop: "tower",
    parcelHint: "Them renvoie au groupe pluriel the tools, les outils.",
    stopHint: "L’atelier est le lieu où se trouvent les outils. Bring them to introduit l’endroit où les apporter.",
    chunks: ["The tools for the clock", "are now at", "the clock tower."],
    modelFr: "Les outils pour l’horloge sont maintenant à la tour.",
    takeaway: "Dans bring it ou bring them, le nombre de l’objet aide à retrouver le mot repris."
  },
  {
    level: 2, id: "a2-gros-plan", title: "Gros plan",
    note: "The radio station needs a lens for its camera. Leave the seeds here and take the lens there.",
    objective: "Comprendre here et there du point de vue de la personne qui parle.",
    parcel: "lens", stop: "radio",
    parcelHint: "Leave the seeds here demande de laisser les graines sur place. Take the lens désigne la lentille à emporter.",
    stopHint: "There reprend le lieu nommé dans la première phrase, celui où l’on a besoin de la lentille.",
    chunks: ["The radio team", "has the lens", "for its camera."],
    modelFr: "L’équipe de la radio a la lentille qu’il lui faut pour sa caméra.",
    takeaway: "Here désigne l’endroit où l’on se trouve. There peut reprendre un lieu cité juste avant."
  },
  {
    level: 3, id: "a2plus-jardin", title: "Un nouveau jardin", pickup: "tower",
    note: "First, collect the map from the clock tower. Then deliver it to the greenhouse. The gardeners want to find the new roof garden.",
    objective: "Suivre un trajet grâce à first, then, from et to.",
    parcel: "map", stop: "greenhouse",
    parcelHint: "Collect the map demande de récupérer la carte. It reprend cette carte dans la deuxième phrase.",
    stopHint: "From désigne le point de départ. La consigne introduite par then donne le lieu de livraison.",
    chunks: ["The map from the clock tower", "is now in", "the greenhouse."],
    modelFr: "La carte qui vient de la tour de l’horloge se trouve maintenant dans la serre.",
    takeaway: "First et then ordonnent les étapes. From et to permettent de suivre le sens du trajet."
  },
  {
    level: 3, id: "a2plus-changement", title: "Changement de programme",
    note: "Take the lens to the greenhouse. Wait! The camera is at the workshop now. Take the lens there instead.",
    objective: "Actualiser un itinéraire après une correction.",
    parcel: "lens", stop: "workshop",
    parcelHint: "La correction change le lieu où se trouve la caméra. Le colis à emporter reste the lens.",
    stopHint: "Now et instead signalent une nouvelle consigne. There reprend le lieu où se trouve désormais la caméra.",
    chunks: ["The workshop now has", "the lens it needs", "for the camera."],
    modelFr: "L’atelier a maintenant la lentille qu’il lui faut pour la caméra.",
    takeaway: "Instead signifie « à la place ». En relisant l’ordre précédent, on peut repérer précisément ce qui a changé."
  },
  {
    level: 3, id: "a2plus-porte", title: "Porte close",
    note: "Leave the tools on the shelf and pick up the key next to them. The radio station is locked. Take the key there.",
    objective: "Distinguer l’objet choisi du repère qui permet de le trouver.",
    parcel: "key", stop: "radio",
    parcelHint: "Next to them indique où se trouve la clé, à côté des outils. Pick up porte sur the key.",
    stopHint: "There renvoie au bâtiment qui est fermé à clé. Relis la phrase contenant locked.",
    chunks: ["The team at the radio station", "can now unlock", "the door."],
    modelFr: "L’équipe de la station de radio peut maintenant ouvrir la porte avec la clé.",
    takeaway: "Next to indique une position. Locked et unlock aident à comprendre le besoin du destinataire."
  },
  {
    level: 4, id: "b1-feu-vert", title: "Feu vert pour les travaux",
    note: "The map has already been sent. The tower keeper still needs the letter giving her permission to start the repairs. She is waiting at the clock tower.",
    objective: "Repérer ce qui a déjà été fait et ce qui reste à faire.",
    parcel: "letter", stop: "tower",
    parcelHint: "Already been sent indique que la carte est déjà partie. Still needs introduit le document encore attendu.",
    stopHint: "She reprend the tower keeper. La dernière phrase précise l’endroit où elle attend.",
    chunks: ["The letter I delivered", "gives the tower keeper", "permission to start the repairs."],
    modelFr: "La lettre que j’ai livrée autorise la gardienne de la tour à commencer les réparations.",
    takeaway: "Already permet d’écarter une tâche accomplie. Still permet de repérer un besoin qui demeure."
  },
  {
    level: 4, id: "b1-boite", title: "Une boîte sur mesure",
    note: "The young plants can stay in the greenhouse. The carpenter wants the packet of seeds so she can make a box that fits it. She is working at the workshop.",
    objective: "Identifier le destinataire à partir du but de la demande.",
    parcel: "seeds", stop: "workshop",
    parcelHint: "Le paquet à mesurer est the packet of seeds. Les jeunes plants sont déjà à leur place.",
    stopHint: "Who needs the packet? C’est la personne qui fabrique la boîte. La dernière phrase situe son travail.",
    chunks: ["I delivered the seeds", "to the carpenter who", "is making the box."],
    modelFr: "J’ai livré les graines à la menuisière qui fabrique la boîte.",
    takeaway: "So someone can … exprime un but. Ce but permet souvent d’identifier à qui un objet est destiné."
  },
  {
    level: 4, id: "b1-avant-la-pluie", title: "Avant la pluie",
    note: "The workshop has agreed to lend its tools to the gardeners. They are waiting at the greenhouse to fix a broken window before it rains.",
    objective: "Retrouver qui prête, qui emprunte et pour quoi faire.",
    parcel: "tools", stop: "greenhouse",
    parcelHint: "Dans lend its tools, le complément de lend est le matériel prêté.",
    stopHint: "Les destinataires sont les jardiniers. They are waiting at … précise où les retrouver.",
    chunks: ["The gardeners have borrowed", "the tools they need", "to fix the window."],
    modelFr: "Les jardiniers ont emprunté les outils dont ils ont besoin pour réparer la fenêtre.",
    takeaway: "Lend présente un prêt du point de vue de celui qui prête. Borrow le présente du point de vue de celui qui emprunte."
  },
  {
    level: 5, id: "b1plus-serrure", title: "Deux possibilités",
    note: "If the workshop door is locked, take the key there. Otherwise, deliver the map to the clock tower. Sam has just checked the workshop door. It is locked.",
    objective: "Choisir la branche d’une consigne conditionnelle à partir d’un fait.",
    parcel: "key", stop: "workshop",
    parcelHint: "Sam confirme la condition introduite par if. Il faut donc choisir le colis prévu pour une porte fermée à clé.",
    stopHint: "There reprend le lieu dont Sam vient de vérifier la porte. Otherwise annoncerait l’autre situation.",
    chunks: ["I brought the key", "because the workshop door", "was locked."],
    modelFr: "J’ai apporté la clé parce que la porte de l’atelier était fermée à clé.",
    takeaway: "If introduit la condition. Otherwise signifie « dans le cas contraire ». Un fait permet de choisir entre les deux."
  },
  {
    level: 5, id: "b1plus-derniere-edition", title: "La dernière édition",
    note: "The plan was to send the map to the radio station. The keeper has since asked for today’s copy at the clock tower. The radio team says yesterday’s copy is good enough for them.",
    objective: "Réviser un projet à la lumière d’une demande plus récente.",
    parcel: "map", stop: "tower",
    parcelHint: "Today’s copy et yesterday’s copy sont deux versions du même document, la carte.",
    stopHint: "The plan was présente l’ancien projet. Since et la dernière remarque de la radio expliquent qui attend la carte du jour.",
    chunks: ["Today’s map went", "to the keeper because", "the radio team could use yesterday’s copy."],
    modelFr: "La carte du jour a été livrée à la gardienne parce que l’équipe de la radio pouvait utiliser celle de la veille.",
    takeaway: "The plan was … présente une intention passée. Has since asked for … introduit une demande faite depuis."
  },
  {
    level: 5, id: "b1plus-ordre-de-passage", title: "Chacun son tour",
    note: "The workshop wants its lens back eventually, but the gardeners get it first. They are waiting at the greenhouse to examine some tiny eggs on a leaf.",
    objective: "Distinguer une étape prioritaire d’une action prévue plus tard.",
    parcel: "lens", stop: "greenhouse",
    parcelHint: "Dans wants its lens back, lens désigne l’objet prêté que l’atelier souhaite récupérer.",
    stopHint: "Eventually situe le retour à l’atelier plus tard. Get it first précise à qui faire la première livraison.",
    chunks: ["The gardeners get the lens", "before it goes back", "to the workshop."],
    modelFr: "Les jardiniers reçoivent la lentille avant son retour à l’atelier.",
    takeaway: "Eventually signifie « à terme, à la fin ». Associé à first, le mot aide à distinguer deux échéances."
  },
  {
    level: 6, id: "b2-gel", title: "Alerte au gel",
    note: "The seeds are due at the greenhouse unless its roof vents freeze. The gardener reports frozen vents and has arranged storage at the clock tower. A different courier is bringing the repair tools.",
    objective: "Appliquer une exception et écarter une autre livraison.",
    parcel: "seeds", stop: "tower",
    parcelHint: "Le message confie les outils à un autre coursier. Ici, on doit transporter ce qui risque de souffrir du gel.",
    stopHint: "Unless introduit l’exception à l’itinéraire habituel. Frozen vents confirme qu’elle s’applique. Le lieu de stockage est donc décisif.",
    chunks: ["The seeds went to the clock tower", "because the greenhouse could no longer", "keep them safe."],
    modelFr: "Les graines ont été livrées à la tour de l’horloge parce qu’elles n’étaient plus à l’abri dans la serre.",
    takeaway: "Une phrase en unless pose une règle assortie d’une exception. Pour agir, cherche si la suite confirme cette exception."
  },
  {
    level: 6, id: "b2-sans-rechange", title: "Le seul jeu disponible",
    note: "Both the workshop and the radio station have requested tools. The workshop can borrow a spare set, whereas the radio station has none. Deliver this set to whichever team has no backup.",
    objective: "Appliquer un critère de priorité à deux demandes concurrentes.",
    parcel: "tools", stop: "radio",
    parcelHint: "This set et a spare set désignent deux jeux d’outils. Les deux équipes demandent le même type de colis.",
    stopHint: "Le critère est has no backup. Whereas oppose les moyens de l’atelier aux moyens de la station de radio.",
    chunks: ["I delivered the tools", "to the team that had", "no spare set."],
    modelFr: "J’ai livré les outils à l’équipe qui n’avait aucun jeu de rechange.",
    takeaway: "Whichever team … désigne l’équipe qui répond au critère indiqué. Whereas aide à comparer les deux cas."
  },
  {
    level: 6, id: "b2-autorisation", title: "Ce qui bloque vraiment",
    note: "The workshop can start without the map. The greenhouse team, however, cannot begin planting until written permission arrives. The signed letter is ready. Make the delivery that lets work begin immediately.",
    objective: "Déduire le colis prioritaire d’un obstacle concret.",
    parcel: "letter", stop: "greenhouse",
    parcelHint: "Written permission doit être apportée par écrit. Le document signé prêt à partir remplit cette fonction.",
    stopHint: "Relis cannot begin … until. La livraison doit débloquer l’équipe qui attend encore l’autorisation.",
    chunks: ["The letter I delivered", "gave the greenhouse team", "permission to begin planting."],
    modelFr: "La lettre que j’ai livrée a permis à l’équipe de la serre de commencer les plantations.",
    takeaway: "Cannot … until … signale ce qui doit se produire pour qu’une action devienne possible."
  },
  {
    level: 7, id: "b2plus-releve", title: "Le relevé définitif",
    note: "The standing order sends the map to the clock tower. A signed correction names the workshop instead, but takes effect only once the roof survey is complete. Its final measurements were approved this morning, bringing the survey to a close.",
    objective: "Croiser une instruction permanente, une modification et sa date d’effet.",
    parcel: "map", stop: "workshop",
    parcelHint: "The map est le colis désigné dans l’ordre d’expédition. A signed correction désigne le document qui modifie cet ordre.",
    stopHint: "Only once fixe la condition d’entrée en vigueur. L’approbation des mesures finales clôt le relevé, ce qui rend la correction applicable.",
    chunks: ["Approval of the final measurements", "made the workshop", "the map’s new destination."],
    modelFr: "L’approbation des mesures finales a fait de l’atelier la nouvelle destination de la carte.",
    takeaway: "Take effect signifie « entrer en vigueur ». Only once indique l’étape à franchir pour que la modification s’applique."
  },
  {
    level: 7, id: "b2plus-recu", title: "La signature compte",
    note: "The lens normally goes to the radio station. Redirect it to the clock tower provided the radio crew has actually received a replacement. An offer alone does not count. The receipt confirms the crew signed for the spare at noon.",
    objective: "Distinguer une offre d’une réception attestée pour appliquer une condition.",
    parcel: "lens", stop: "tower",
    parcelHint: "Redirect it reprend la lentille de la première phrase. The spare désigne celle que l’équipe de la radio a reçue par ailleurs.",
    stopHint: "Provided signifie « à condition que ». Le reçu signé confirme que la radio a bien reçu une autre lentille. L’instruction de réacheminement prend effet.",
    chunks: ["The signed receipt confirmed", "that the tower could now", "receive the original lens."],
    modelFr: "Le reçu signé confirmait que la tour pouvait désormais recevoir la lentille initialement prévue.",
    takeaway: "Provided pose une condition. Sign for a parcel atteste la réception d’un colis, une étape distincte de l’offre ou de l’envoi."
  },
  {
    level: 7, id: "b2plus-passation", title: "La relève en direct",
    note: "The presenter is due at the workshop after her broadcast. Her key must reach her before she leaves the radio station. Although the handover was scheduled for noon, her latest message reads, “We’re still live. My replacement hasn’t arrived.”",
    objective: "Déduire une position actuelle en confrontant horaire prévu et témoignage récent.",
    parcel: "key", stop: "radio",
    parcelHint: "Her key must reach her identifie la clé à remettre en main propre. My replacement désigne ici la personne qui doit assurer la relève.",
    stopHint: "L’horaire annoncé est dépassé par le dernier message. We’re still live et hasn’t arrived indiquent que la présentatrice est encore à l’antenne.",
    chunks: ["The key had to reach the presenter", "while she was still", "at the radio station."],
    modelFr: "La clé devait parvenir à la présentatrice pendant qu’elle se trouvait encore à la station de radio.",
    takeaway: "Is due at et was scheduled for décrivent un programme. Still et hasn’t arrived renseignent sur la situation effective."
  }
];
