import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
  Audio,
  staticFile,
} from "remotion";

const BATTLE = {
  partA: { nom: "iPhone", emoji: "🍎", couleur: "#c0392b" },
  partB: { nom: "android", emoji: "🤖", couleur: "#2980b9" },
  lignes: [
    { qui: "A", texte: "Je suis l'iPhone, la pomme que tout le monde veut toucher 🍎" },
    { qui: "A", texte: "Mon design est ce que tu ne pourras jamais égaler ✨" },
    { qui: "A", texte: "Mon écosystème c'est de l'art, le tien c'est du chinois de cantine 💅" },
    { qui: "B", texte: "Ton chargeur change tous les trois ans c'est dingue 🔌" },
    { qui: "B", texte: "Ils te revendent chaque année la même brique avec un nom différent 😴" },
    { qui: "B", texte: "On s'en fout de ton logo, ta pub c'est pervers 🤮" },
    { qui: "A", texte: "Entre-temps t'as chopé trois virus et un ransomware 🦠" },
    { qui: "A", texte: "Ton lancement l'ont vu trois personnes dont le PR de ta boîte, sais comment c'est frérot 😭" },
    { qui: "B", texte: "Bro, ce truc je l'avais déjà depuis novembre 😂" },
    { qui: "B", texte: "1400 euros pour les mêmes widgets, t'es un vrai clown 🤡" },
    { qui: "B", texte: "T'es un abonnement déguisé en téléphone, je t'écrase K.O 💀" },
  ],
  question: "Qui est le meilleur ? 🔥",
};

const DUREE_INTRO = 0;
const DUREE_LIGNE = 180;

const Micro = ({ couleur }: { couleur: string }) => (
  <svg width="50" height="75" viewBox="0 0 40 60">
    <rect x="10" y="0" width="20" height="30" rx="10" fill="#222" />
    <rect x="13" y="3" width="14" height="24" rx="7" fill="#555" />
    <line x1="10" y1="10" x2="30" y2="10" stroke="#333" strokeWidth="1.5" />
    <line x1="10" y1="16" x2="30" y2="16" stroke="#333" strokeWidth="1.5" />
    <line x1="10" y1="22" x2="30" y2="22" stroke="#333" strokeWidth="1.5" />
    <rect x="17" y="30" width="6" height="20" fill="#333" />
    <ellipse cx="20" cy="55" rx="10" ry="4" fill="#222" />
    <rect x="10" y="28" width="20" height="5" rx="2" fill={couleur} />
  </svg>
);

export const MyComposition = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalLignes = BATTLE.lignes.length;
  const frameDopoIntro = frame - DUREE_INTRO;
  const lineIndex = Math.floor(frameDopoIntro / DUREE_LIGNE);
  const frameInLinea = frameDopoIntro % DUREE_LIGNE;
  const frameQuestion = frame - (DUREE_INTRO + totalLignes * DUREE_LIGNE);

  const bounceA = spring({ fps, frame, config: { damping: 8, stiffness: 150 } });
  const bounceB = spring({ fps, frame: frame - 15, config: { damping: 8, stiffness: 150 } });

  const isATalking = frameDopoIntro >= 0 && BATTLE.lignes[lineIndex]?.qui === "A";
  const isBTalking = frameDopoIntro >= 0 && BATTLE.lignes[lineIndex]?.qui === "B";

  const shakeA = isATalking ? Math.sin(frame * 1.5) * 6 : 0;
  const shakeB = isBTalking ? Math.sin(frame * 1.5) * 6 : 0;

  const scaleA = isATalking ? 1.3 : 0.85;
  const scaleB = isBTalking ? 1.3 : 0.85;

  const translateXA = isATalking ? 60 : -20;
  const translateXB = isBTalking ? -60 : 30;

  const microRaiseA = isATalking ? -20 : 0;
  const microRaiseB = isBTalking ? -20 : 0;

  const getCurrentLine = () => {
    if (frameDopoIntro < 0 || lineIndex >= totalLignes) return null;
    const line = BATTLE.lignes[lineIndex];
    const letters = Math.floor(
      interpolate(frameInLinea, [0, 40], [0, line.texte.length], {
        extrapolateRight: "clamp",
      })
    );
    return { ...line, visibile: line.texte.slice(0, letters) };
  };

  const currentLine = getCurrentLine();

  const bubbleOpacity = currentLine
    ? interpolate(frameInLinea, [0, 10, 70, 90], [0, 1, 1, 0], {
        extrapolateRight: "clamp",
      })
    : 0;

  const isQuestionVisible = frameQuestion > 0;
  const questionLetters = isQuestionVisible
    ? Math.floor(
        interpolate(frameQuestion, [0, 40], [0, BATTLE.question.length], {
          extrapolateRight: "clamp",
        })
      )
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5e6c8", overflow: "hidden" }}>

      {/* BEAT AUDIO */}
      <Audio src={staticFile("beat.mp3")} volume={0.7} />

      {/* TITOLO — fisso in alto */}
      <div style={{
        position: "absolute",
        top: 300,
        width: "100%",
        textAlign: "center",
        lineHeight: 0.9,
        fontFamily: "Georgia, serif",
      }}>
        <span style={{ fontSize: 90, fontWeight: "bold", color: BATTLE.partA.couleur, display: "block" }}>
          {BATTLE.partA.nom}
        </span>
        <span style={{ fontSize: 80, fontWeight: "bold", color: "#333", display: "block" }}>
          VS
        </span>
        <span style={{ fontSize: 90, fontWeight: "bold", color: BATTLE.partB.couleur, display: "block" }}>
          {BATTLE.partB.nom}
        </span>
      </div>

      {/* BUBBLE TESTO — al centro */}
      <div style={{
        position: "absolute",
        top: 1400,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: bubbleOpacity,
      }}>
        <div style={{
          backgroundColor: currentLine?.qui === "A" ? BATTLE.partA.couleur : BATTLE.partB.couleur,
          color: "white",
          borderRadius: 24,
          padding: "18px 32px",
          fontSize: 42,
          maxWidth: "85%",
          textAlign: "center",
          fontWeight: "bold",
          fontFamily: "Comic Sans MS, cursive",
        }}>
          {currentLine?.visibile || ""}
        </div>
      </div>

      {/* PERSONAGGI — centro schermo */}
      <div style={{
        position: "absolute",
        top: 900,
        width: "100%",
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: 140,
      }}>
        {/* Personaggio A */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            position: "relative",
            transform: `translateY(${(1 - bounceA) * 80}px) translateX(${shakeA + translateXA}px) scale(${scaleA})`,
            filter: isATalking ? `drop-shadow(0 0 20px ${BATTLE.partA.couleur})` : "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}>
            <div style={{ fontSize: 200 }}>{BATTLE.partA.emoji}</div>
            <div style={{
              position: "absolute",
              bottom: 10,
              right: -15,
              transform: `translateY(${microRaiseA}px)`,
            }}>
              <Micro couleur={BATTLE.partA.couleur} />
            </div>
          </div>
          <div style={{
            fontSize: 36,
            fontWeight: "bold",
            color: BATTLE.partA.couleur,
            fontFamily: "Comic Sans MS, cursive",
            marginTop: 8,
          }}>
            {BATTLE.partA.nom}
          </div>
        </div>

        {/* Personaggio B */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            position: "relative",
            transform: `translateY(${(1 - bounceB) * 80}px) translateX(${shakeB + translateXB}px) scale(${scaleB})`,
            filter: isBTalking ? `drop-shadow(0 0 20px ${BATTLE.partB.couleur})` : "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}>
            <div style={{ fontSize: 200 }}>{BATTLE.partB.emoji}</div>
            <div style={{
              position: "absolute",
              bottom: 10,
              left: -15,
              transform: `translateY(${microRaiseB}px)`,
            }}>
              <Micro couleur={BATTLE.partB.couleur} />
            </div>
          </div>
          <div style={{
            fontSize: 36,
            fontWeight: "bold",
            color: BATTLE.partB.couleur,
            fontFamily: "Comic Sans MS, cursive",
            marginTop: 8,
          }}>
            {BATTLE.partB.nom}
          </div>
        </div>
      </div>

      {/* DOMANDA FINALE */}
      {isQuestionVisible && (
        <div style={{
          position: "absolute",
          bottom: 120,
          width: "100%",
          textAlign: "center",
          fontSize: 52,
          fontWeight: "bold",
          color: "#333",
          fontStyle: "italic",
          fontFamily: "Georgia, serif",
          opacity: interpolate(frameQuestion, [0, 20], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          {BATTLE.question.slice(0, questionLetters)}
        </div>
      )}

    </AbsoluteFill>
  );
};