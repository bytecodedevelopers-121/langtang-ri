import type { PageContent } from "../types/page-content.types";

// The page's own text, until staff publish theirs. Kept in two copies, like home-content.ts.
export const managingDirectorContent: PageContent = {
  seo: {
    title: "About Managing Director",
    description: "Meet Mrs. Pamfa Dhamala, Managing Director of Langtang Ri Trekking, who has worked in Nepal’s tourism industry since 2003.",
  },
  sections: [
    {
      type: "hero",
      visible: true,
      data: {
        heading: "About Managing Director",
        intro: "Unforgettable travel experiences in the Himalayas, guided by the people who call them home.",
        image: "/images/managing-director/hero.webp",
      },
    },
    {
      type: "profile",
      visible: true,
      data: {
        heading: "Mrs. Pamfa Dhamala",
        text: "<p>Mrs. <strong>Pamfa Dhamala</strong>, Managing Director of Langtang Ri Trekking, has been a pioneering figure in Nepal’s tourism industry since 2003. Over the last two decades, she has been instrumental in promoting sustainable tourism, empowering women, and contributing to community development. Recognized with multiple awards, including the Gantbya Nepal Award in 2010 and the Women’s Leadership Award by CMO Asia in 2018, Pamfa’s dedication to advancing Nepal’s tourism and women’s entrepreneurship is truly commendable.</p><p>In her leadership roles with the Nepal Tourism Board, PATA, and the Confederation of Nepalese Industries (CNI), she has driven efforts to expand Nepal’s global presence and enhance its tourism offerings. Beyond her professional achievements, Pamfa has championed environmental initiatives, healthcare accessibility in remote areas, and opportunities for women in the trekking industry, including creating all-female trek teams. Her visionary leadership continues to inspire positive change while fostering growth in Nepal’s tourism sector.</p>",
        image: "/images/managing-director/portrait.webp",
        imageAlt: "Mrs. Pamfa Dhamala, smiling, in a red sari",
      },
    },
  ],
};
