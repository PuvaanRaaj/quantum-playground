export const demos = [
  {
    id: "wormhole",
    title: "Wormholes",
    subject: "General relativity",
    intro:
      "Could a shortcut connect distant regions of space? Some solutions of Einstein’s equations allow a bridge called a wormhole. This curved surface represents a two-dimensional slice of space. The dot traces its shape. Whether anything could travel through such a bridge remains speculative.",
    tryIt:
      "Turn the bridge sideways and widen its throat. Follow the dot through the narrowest ring. It stays on the surface the whole way.",
    lesson: "general-relativity",
    source: "Einstein Online",
    url: "https://www.einstein-online.info/en/explandict/Wormhole/",
  },
  {
    id: "strings",
    title: "String theory",
    subject: "Theoretical physics",
    intro:
      "A single guitar string can play many notes. String theory proposes that different vibrations of tiny strings could likewise appear as different particles. This idea remains unconfirmed. The model uses an ordinary string held at both ends to show how distinct vibration patterns arise.",
    tryIt:
      "Switch from mode 2 to mode 3. Gold dots mark stationary nodes. Watch the midpoint change from a stationary point to a point of maximum swing.",
    lesson: "fourier-series",
    source: "Physics World",
    url: "https://physicsworld.com/a/the-search-for-extra-dimensions/",
  },
  {
    id: "orbits",
    title: "Kepler’s orbits",
    subject: "Astronomy",
    intro:
      "A planet follows an ellipse with its star at one focus. Kepler’s second law says that the line from star to planet sweeps out equal areas in equal times. Close to the star, that line is shorter, so the planet must move faster.",
    tryIt:
      "The gold sector covers one twelfth of the period. Dots mark equal time steps. Raise the eccentricity from zero to 0.8. Where do the gaps between dots grow widest?",
    lesson: "general-relativity",
    source: "NASA Science",
    url: "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/",
  },
  {
    id: "mobius",
    title: "Möbius strip",
    subject: "Mathematics",
    intro:
      "Join the ends of a paper strip to make a band. Give one end a half turn before joining and you get a Möbius strip. The twist connects the two long edges into one continuous boundary, and the surface has just one side.",
    tryIt:
      "Follow the gold dot back to the white starting mark. Compare one half twist with two, then predict what three will do.",
    lesson: "trigonometry",
    source: "Wolfram MathWorld",
    url: "https://mathworld.wolfram.com/MoebiusStrip.html",
  },
  {
    id: "quantum",
    title: "Hydrogen orbitals",
    subject: "Quantum mechanics",
    intro:
      "Imagine preparing many hydrogen atoms in the same 2p state and measuring each electron’s position once. Each dot represents one possible result. Dense regions mark more likely outcomes. A plane through the nucleus where the probability density vanishes separates the two lobes.",
    tryIt:
      "Gold rings mark the nodal plane. The colors distinguish opposite signs of the wavefunction. Change the orbital orientation by 90°. How does the plane of zero density turn with it?",
    lesson: "hydrogen-atom",
    source: "Chemistry LibreTexts",
    url: "https://chem.libretexts.org/Courses/Sonoma_State_University/SSU_Chem_335A/Material_for_Exam_1/Unit_1%3A_Structure_and_Bonding/1.02%3A_Atomic_Structure%3A_Orbitals",
  },
  {
    id: "gates",
    title: "Quantum gates",
    subject: "Quantum computing",
    intro:
      "The Bloch sphere maps a qubit’s state to a point. Starting at the north pole, |0⟩, the Ry gate rotates the state around the y-axis. The endpoint determines the chance of measuring 1 in the computational basis. That chance reaches 100% at the south pole.",
    tryIt:
      "Compare 90° and 270°. The endpoints lie on opposite sides of the equator, yet both give a 50% chance of measuring 1.",
    lesson: "qubits-bloch-sphere",
    source: "IBM Quantum",
    url: "https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.RYGate",
  },
] as const;
