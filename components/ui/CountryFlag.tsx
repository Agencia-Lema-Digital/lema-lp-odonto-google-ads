// Bandeiras em SVG inline para o seletor de país do telefone.
//
// Por que não emoji (🇧🇷): o Windows não tem os glifos de bandeira na fonte de
// emoji e renderiza os Regional Indicators como letras ("BR", "PT"), quebrando a
// leitura visual no desktop. SVG renderiza igual em Windows, Android e iOS.
//
// Desenhos simplificados de propósito: exibidos a ~20px, detalhes finos (estrelas
// da bandeira do Brasil, águia do México, brasão de Portugal) viram ruído.

type FlagProps = { className?: string };

const VB = "0 0 640 480"; // proporção 4:3 em todas, para alinharem entre si

function Svg({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox={VB}
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      {children}
    </svg>
  );
}

function BR({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#009b3a" />
      <path d="M320 48 596 240 320 432 44 240Z" fill="#fedf00" />
      <circle cx="320" cy="240" r="94" fill="#002776" />
    </Svg>
  );
}

function US({ className }: FlagProps) {
  // 13 listras + cantão. Estrelas viram pontos: legíveis no tamanho usado.
  const stripes = Array.from({ length: 13 }, (_, i) => (
    <rect key={i} y={(480 / 13) * i} width="640" height={480 / 13} fill={i % 2 === 0 ? "#b22234" : "#fff"} />
  ));
  const stars = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      stars.push(<circle key={`${r}-${c}`} cx={26 + c * 52} cy={26 + r * 60} r="9" fill="#fff" />);
    }
  }
  return (
    <Svg className={className}>
      {stripes}
      <rect width="272" height={(480 / 13) * 7} fill="#3c3b6e" />
      {stars}
    </Svg>
  );
}

function PT({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#f00" />
      <rect width="256" height="480" fill="#060" />
      <circle cx="256" cy="240" r="72" fill="#ff0" />
      <circle cx="256" cy="240" r="46" fill="#fff" />
      <circle cx="256" cy="240" r="30" fill="#f00" />
    </Svg>
  );
}

function GB({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#012169" />
      <path d="M0 0 640 480M640 0 0 480" stroke="#fff" strokeWidth="96" />
      <path d="M0 0 640 480M640 0 0 480" stroke="#c8102e" strokeWidth="58" />
      <path d="M320 0v480M0 240h640" stroke="#fff" strokeWidth="160" />
      <path d="M320 0v480M0 240h640" stroke="#c8102e" strokeWidth="96" />
    </Svg>
  );
}

function ES({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#aa151b" />
      <rect y="120" width="640" height="240" fill="#f1bf00" />
    </Svg>
  );
}

function AR({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#74acdf" />
      <rect y="160" width="640" height="160" fill="#fff" />
      <circle cx="320" cy="240" r="46" fill="#f6b40e" />
    </Svg>
  );
}

function MX({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#ce1126" />
      <rect width="426" height="480" fill="#fff" />
      <rect width="213" height="480" fill="#006847" />
      <circle cx="320" cy="240" r="46" fill="#8c9157" />
    </Svg>
  );
}

function AO({ className }: FlagProps) {
  return (
    <Svg className={className}>
      <rect width="640" height="480" fill="#000" />
      <rect width="640" height="240" fill="#cc092f" />
      <circle cx="320" cy="240" r="62" fill="none" stroke="#ffcb00" strokeWidth="26" />
      <path d="M320 196l14 44h46l-37 27 14 44-37-27-37 27 14-44-37-27h46z" fill="#ffcb00" />
    </Svg>
  );
}

const FLAGS: Record<string, (p: FlagProps) => React.ReactElement> = {
  BR, US, PT, GB, ES, AR, MX, AO,
};

// `iso` = ISO 3166-1 alpha-2 do país (campo `iso` de COUNTRIES).
export default function CountryFlag({ iso, className = "" }: { iso: string; className?: string }) {
  const Flag = FLAGS[iso];
  if (!Flag) return null;
  return (
    // Borda sutil evita que bandeiras com branco (US, AR, MX) sumam no fundo claro
    <span
      className={`inline-block flex-shrink-0 overflow-hidden rounded-[2px] ${className}`}
      style={{ boxShadow: "0 0 0 1px rgba(0,0,0,0.12)", lineHeight: 0 }}
    >
      <Flag className="block w-full h-full" />
    </span>
  );
}
