import Image from "next/image";
import type { ReactNode } from "react";
import { ExternalLink } from "@/components/external-link";
import styles from "./papers.module.css";

// Render the supplied papers as static text. The originals retain their cover
// pages. Editorial notes in the web edition are separate from the author's text.
function Reference({ number }: { number: number }) {
  return (
    <sup>
      <a
        className={styles.reference}
        id={`reference-${number}`}
        href={`#footnote-${number}`}
        role="doc-noteref"
        aria-label={`Footnote ${number}`}
      >
        {number}
      </a>
    </sup>
  );
}

function Footnote({ number, children }: { number: number; children: ReactNode }) {
  return (
    <li id={`footnote-${number}`} tabIndex={-1}>
      {children}{" "}
      <a
        className={styles.back}
        href={`#reference-${number}`}
        role="doc-backlink"
        aria-label={`Back to text at footnote ${number}`}
      >
        Back to text
      </a>
    </li>
  );
}

export function AirlinePaper() {
  return (
    <>
      <p>
        Governments may think they know what services their citizens need and how best to
        provide them, but in some situations, like in the airline industry, a free market is
        better for consumers. Many countries discovered these effects when they deregulated
        their aviation industries in the late 20th and early 21st century. Deregulation,
        sometimes called privatization, is when a country makes previously nationalized
        products and services into private companies owned and operated by private
        (non-governmental) actors. While there are some instances where airline privatization
        harmed the consumer, it typically resulted in positive outcomes. For example, in
        Canada during the 1980s, after they deregulated their aviation market, Air Canada and
        CAIL became a duopoly, which stalled innovation. In Australia, however, deregulation
        led to new competition spearheaded by Compass Airlines and forced the industry to
        innovate to stay competitive. The primary impact of deregulation and privatization of
        the 1990s was aligning the industry with consumer values and creating an environment
        where the traveler’s interests were a larger priority for airlines.
      </p>
      <p>
        By reducing unnecessary overhead and cutting redundant spending, airline privatization
        in the late 20th and early 21st centuries led to lower airline ticket prices while
        increasing airlines' profit margins. One example of this can be found in Australia,
        which deregulated its airline industry in October 1990. Between September of 1990 and
        June of 1991, on 17 aggregated routes, their average fare price dropped 12.2 percent,
        adjusted for inflation.<Reference number={1} /> More industry competition lowered prices because each
        airline needed to innovate to keep its customers. This price drop aligned well with
        consumer interests, as it was cheaper to fly, thus allowing them to save money on
        travel. Another example of this is the deregulation between 2000 and 2010 in Turkey,
        and in the Turkish market, they saw massive price decreases as well. As shown in <a className={styles.figureLink} href="#figure-1">Figure 1</a>,
        after 2008, when Turkey deregulated their pricing, there was a sharp drop in fares,
        and then it plateaued for a decade.<Reference number={2} /> The freedom to operate without restrictions
        on operating model and pricing structure allowed these airlines to innovate and create
        new, more efficient routes that optimize for costs and convenience. This aligned the
        airlines and the consumers by allowing them to choose the airline based on their
        expenses and efficiency, forcing airlines to innovate to match travelers’ preferences.
      </p>
      <figure className={styles.chart} id="figure-1" tabIndex={-1}>
        <a href="/writing/airline-figure-1.png">
          <Image unoptimized src="/writing/airline-figure-1.png" width={2048} height={1086}
            alt="Enlarge Figure 1. In Turkey, passenger numbers rose between 2003 and 2016, while inflation-adjusted fares dropped sharply in 2008 and stayed below their earlier peaks." />
        </a>
        <figcaption>
          <strong>Figure 1.</strong> Number of passengers and average ticket prices.
          From Çetin and Eryigit, <a href="#footnote-2">“Estimating the Economic Effects
          of Airline Deregulation,”</a> p. 409.{" "}
          <a href="/writing/airline-deregulation.pdf#page=9">View the appendix in the PDF</a>
        </figcaption>
      </figure>
      <p>
        Airline deregulation also introduced industry segmentation, creating premium (legacy)
        and low-cost carriers (LCCs). When the airline industry was regulated, governments set
        routes, which often meant inefficient operations with empty legs and problems with
        aircraft/crew placement. Soon after deregulation, airlines changed their models to the
        hub-and-spoke model. The legacy carriers, such as United in the US and Qantas in
        Australia, continued with this model because it was convenient for travelers and
        allowed them to consolidate passengers, connections, and resources into fewer
        airports. <Reference number={3} /> The hub-and-spoke model made travel easier for consumers because they
        could fly into their airline’s hub and then to their final destination. It allowed for
        easier connections, and airlines that made travel easier for the consumer attracted
        more customers, incentivizing these airlines to make these hubs for the traveler’s
        convenience. In contrast, before, they might have had to connect through more than one
        airport, which was a worse experience. It also meant that services like maintenance,
        storage, cleaning, and resupplying could be centralized. Another market segment born
        out of deregulation is the introduction of LCCs, like Southwest in the US, and Ryan
        Air in Europe. Like the name suggests, these carriers offer fewer perks when flying,
        but their cheaper costs are quite appealing for some. This model could have only
        evolved in a privatized environment, because when governments regulated the industry,
        their fare structure was rigid, and there was little to no place in the industry to
        create such an airline.<Reference number={4} /> LCCs allowed more people to travel by air, and they
        reduced the barrier of entry for this quick and easy method of long-haul
        transportation. The airline industry's deregulation allowed more people to fly,
        creating these different models. It made it easier for people to get places
        efficiently, which is all in the consumer's interest.
      </p>
      <p>
        Competitive dynamics also changed after airlines were privatized, with some markets
        booming with more airlines and offerings and others developing monopolies or
        duopolies. Deregulation was widely successful for consumer interests; however, there
        are a couple of examples where it created monopolies and duopolies, and these outcomes
        were not as favorable for the traveler. In all free market economies, there are always
        trade-offs; in some markets, these come in the form of market consolidation and the
        concentration of power in a few companies. This effect of market consolidation
        occurred in Canada, where many regional airlines are merged into a duopoly. A report
        on Canada’s economy after the privatization of the industry said, "As deregulation was
        dawning in Canada in 1982, there were six carriers providing scheduled jet services.
        [...] The regional remaining carriers were all very small, [..] Over the next seven
        years, CP Air, the four small regional carriers, and Ward Air were combined into
        Canadian Airlines International Limited (CAIL).”<Reference number={5} /> When the industry became
        deregulated, bigger companies bought out the competition to gain more consumers. This
        led these Canadian airlines to become complacent. Fortunately for consumers, airlines
        outside Canada put competitive pressure on it to innovate. But, in most cases, this
        does not happen, and deregulation positively impacts these consumers by increasing
        competition. In a book written by Daniel P. Kaplan, he explains, “Competition, for all
        its imperfections, has shown itself superior to regulation as a means of serving the
        public interest. In addition, it offers the hope of being a persistently effective
        mechanism for holding costs and prices in check and stimulating cost, price, and
        service innovation.<Reference number={6} /> This is backed up by a report written in Australia one year
        after they deregulated their airline industry: “An important goal of deregulation was
        increased competition…only one month after the formal start of deregulation, Compass
        Airlines commenced operation, and now provides services to Sydney, Melbourne,
        Brisbane, Adelaide, Perth and Cairns.”<Reference number={7} /> The report also outlined that Compass had
        “a national market share of more than 10 percent”<Reference number={8} /> These competitive pressures
        would have never happened under a regulated industry because airlines would have no
        incentive to compete against other airlines since they were all receiving government
        subsidies. Competition allows for a better alignment with consumer interests because
        it forces companies to innovate instead of relying on government subsidies and
        taxpayers to keep them afloat.
      </p>
      <p>
        After deregulation, airlines created more routes to more places, which meant that
        passengers could travel on their schedule, instead of being confined by the airlines’
        schedules. This also meant that more direct flights were added, eliminating the need
        for some connecting flights, which is more convenient for the traveler. They added
        more aircraft to their fleet, increasing air travel availability and making travel
        easier when flying. In Turkey, massive growth occurred in the airline industry between
        2002 and 2014 after the airline industry became privatized. The number of wide-body
        aircraft doubled from 150 to 300 over that time, corresponding with their seating
        capacity increase from 25,114 to over 50,000 in that same period. In addition, in the
        first months of 2003, there were 11,248 flights, whereas in that same period in 2014,
        that number more than quadrupled to 46,359. Also during this period, the number of
        destinations increased from 25 to 45, with the number of hubs rising from two to
        seven, which were now operated by nine airlines instead of just one.<Reference number={9} /> This growth
        coincides with the deregulation of Turkey’s airline industry and shows how these
        airlines can grow massively in short periods without government inefficiencies and
        bureaucracy. This was great for the consumer because they could reach more
        destinations in less time and at more regular frequencies. It also meant they had more
        airlines to choose from, which created competition and sparked innovation in the
        space. Another benefit of deregulation was the increase in departure frequencies. In
        Canada, departure frequency had risen 114% in the north, and 93% in the south.<Reference number={10} />{" "}
        This increase means that consumers no longer have to plan their flights around when
        the airline has them, but can choose when to go based on a wide selection of flights.
        Another benefit to the consumer is that if a flight gets cancelled, the consumer has
        more flight choices, instead of potentially waiting days for the next flight.
        Consumers could now fly to more places, in faster times, and on their schedule, which
        the airline industry's deregulation has afforded.
      </p>
      <p>
        Airline deregulation created an environment where new airlines could be introduced
        into the industry, which created competition. This competition led to optimization and
        efficiency, lowering costs, and more diversity in flight options and airline services.
        Out of this came legacy carriers with hub-and-spoke models, and low-cost carriers with
        point-to-point models, while both models increased their number of aircraft, seats,
        frequency of flights, and destinations. All of this contributed to a better air travel
        experience, which pushed many travelers to choose flying over other means of
        transportation. This created a virtuous cycle of demand and innovation, where with
        more demand, airlines needed to continue to innovate and find new ways to attract
        customers. This cycle has helped shape the current state of the airline industry, with
        so many different services and options available, allowing air travel to become the
        dominant means of long-distance transportation.
      </p>

      <h2 id="footnotes">Footnotes</h2>
      <ol aria-labelledby="footnotes" className={styles.footnotes}>
        <Footnote number={1}>
          Bureau of Transport and Communications Economics, <cite>Deregulation of Domestic
          Aviation-the First Year</cite>, by Bureau of Transport and Communications Economics,
          report no. 73, xiv-xv, 1991, accessed March 20, 2025,{" "}
          <ExternalLink href="https://www.bitre.gov.au/sites/default/files/report_073.pdf">Australian transport report 73 (PDF)</ExternalLink>.
        </Footnote>
        <Footnote number={2}>
          Tamer Çetin and Kadir Y. Eryigit, "Estimating the Economic Effects of Airline
          Deregulation," <cite>Journal of Transport Economics and Policy</cite> 52, no. 4
          (2018): 409, JSTOR.
        </Footnote>
        <Footnote number={3}>
          Fred Smith and Braden Cox, "Airline Deregulation," Econlib, last modified 2024,
          accessed April 6, 2025,{" "}
          <ExternalLink href="https://www.econlib.org/library/Enc/AirlineDeregulation.html">Econlib on airline deregulation</ExternalLink>.
        </Footnote>
        <Footnote number={4}>
          Ibid
        </Footnote>
        <Footnote number={5}>
          Tae Hoon Oum, W.T Stanbury, and Michael W. Tretheway, "Airline Deregulation in
          Canada and Its Economic Effects," <cite>Transportation Journal</cite> 30, no. 4
          (1991): 9, JSTOR.
        </Footnote>
        <Footnote number={6}>
          Daniel P. Kaplan, <cite>Deregulating the Airlines</cite> (Mit Press, 1985), 5,{" "}
          <ExternalLink href="https://www.google.com/books/edition/_/kwc6AQAAMAAJ?hl=en&amp;gbpv=1">Kaplan’s book on Google Books</ExternalLink>.
        </Footnote>
        <Footnote number={7}>
          Bureau of Transport and Communications Economics, <cite>Deregulation of
          Domestic</cite>, xiii-xiv.
        </Footnote>
        <Footnote number={8}>
          Ibid
        </Footnote>
        <Footnote number={9}>
          Çetin and Eryigit, "Estimating the Economic," 408.
        </Footnote>
        <Footnote number={10}>
          Oum, Stanbury, and Tretheway, "Airline Deregulation," 14.
        </Footnote>
      </ol>

      <h2 id="works-cited">Works Cited</h2>
      <ul role="list" aria-labelledby="works-cited" className={styles.works}>
        <li>
          Bureau of Transport and Communications Economics. <cite>Deregulation of Domestic
          Aviation-the First Year</cite>. By Bureau of Transport and Communications Economics.
          Report no. 73. 1991. Accessed March 20, 2025.{" "}
          <ExternalLink href="https://www.bitre.gov.au/sites/default/files/report_073.pdf">Australian transport report 73 (PDF)</ExternalLink>.
        </li>
        <li>
          Çetin, Tamer, and Kadir Y. Eryigit. "Estimating the Economic Effects of Airline
          Deregulation." <cite>Journal of Transport Economics and Policy</cite> 52, no. 4
          (2018): 404-26. JSTOR.
        </li>
        <li>
          Kaplan, Daniel P. <cite>Deregulating the Airlines</cite>. MIT Press, 1985.{" "}
          <ExternalLink href="https://www.google.com/books/edition/_/kwc6AQAAMAAJ?hl=en&amp;gbpv=1">Kaplan’s book on Google Books</ExternalLink>.
        </li>
        <li>
          Oum, Tae Hoon, W.T. Stanbury, and Michael W. Tretheway. "Airline Deregulation in
          Canada and Its Economic Effects." <cite>Transportation Journal</cite> 30, no. 4
          (1991): 4-22. JSTOR.
        </li>
        <li>
          Smith, Fred, and Braden Cox. "Airline Deregulation." Econlib. Last modified 2024.
          Accessed April 6, 2025.{" "}
          <ExternalLink href="https://www.econlib.org/library/Enc/AirlineDeregulation.html">Econlib on airline deregulation</ExternalLink>.
        </li>
      </ul>
    </>
  );
}

export function GazaPaper() {
  return (
    <>
      <p>
        On October 7, 2023, thousands of missiles were launched into populated cities, and
        Hamas militants invaded on the ground, leading to thousands of deaths and hundreds of
        Israelis taken hostage. This attack led to a conflict that continued until early
        October 2025, when peace talks between Hamas and Israel finally reached a long-term
        ceasefire. However, this ceasefire is tenuous and has been broken multiple times by
        both sides. A long-term plan is needed to give the people of Gaza a voice in their
        governance and to rebuild the region after the destruction. To maintain stability and
        ensure success in the Gaza Strip, a transitional government must be put in place to
        restore power to the Palestinian people and remove Hamas from political power, with an
        eventual handoff to the Palestinian Authority to govern independently. For this
        transition and rebuilding process to succeed, social services must be rebuilt, and
        their governance structure must be redeveloped to ensure stability and reduce reliance
        on foreign aid. The current policy dictates immediate and short-term goals. Still,
        there is no long-term plan that sets the region on a path to redevelopment that
        results in the population having autonomy and representation. The proposal in this
        paper allows the people of Gaza to have their own autonomous state, which is best
        because it preserves their voice and lets them determine their future. This paper will
        break down the history, identify problems with other policies, and propose a plan to
        rebuild the region, leading to long-term stability.
      </p>
      <p>
        Over the past 75 years, the current implementation of the two-state solution in the
        Middle East has caused multiple wars and conflicts, the latest in October 2023, when
        Hamas carried out attacks in Israel, killing over a thousand civilians.<Reference number={1} /> In 1947,
        after World War II, the newly formed United Nations was tasked with deciding what to
        do with the land that is now called Israel. Their proposal was a two-state solution in
        which the Jewish and Arab peoples would each have their own nation. However, since the
        beginning, many of the countries in the Middle East surrounding Israel have been
        hostile towards it, and there have been conflicts like the Yom Kippur War and the
        Six-Day War, where Israel has annexed portions of land that used to be Palestinian
        territory.<Reference number={2} /> These conflicts built up tension between the factions, and this is how
        Hamas, a militant group in the Gaza Strip, rose to power in 2006. They campaigned on
        the promise of reform and the return of power to the Gazan people, and became very
        popular with this message. The Gazan people voted them into office in the 2006
        election, and since then, they have been in power in the region.<Reference number={3} /> On October 7,
        2023, they launched the aforementioned attacks, which led to a two-year war that ended
        in October 2025 when the United States brokered a ceasefire between the 2 sides. This
        represented a major step toward stopping the violence, but even after the ceasefire,
        it has still been broken multiple times by both sides.
      </p>
      <p>
        Since the ceasefire, the Trump administration has developed short-term plans for this
        postwar reality, but no long-term policies have been proposed. The US administration's
        proposal is commonly referred to as Trump’s 20-point plan. This plan outlines
        immediate steps, with the first 3 being the end of the war, with Israel backing out of
        the region, and Hamas being demilitarized.<Reference number={4} /> The next steps relate to how hostages
        are released and what will happen to those detained by Israel. The plan then discusses
        aid to be provided to the people of Gaza and the establishment of a temporary
        government.<Reference number={5} /> It briefly notes that the US would put the nation in an economically
        advantageous position for trade to help its economy rebound, and ends with a few
        stipulations about what would happen if a return to conflict were to occur.
      </p>
      <p>
        The 20-point plan is not robust because it is not comprehensive enough and does not
        provide guidance on the Gaza Strip's long-term prospects. While this plan may seem
        solid, it is not a full plan that could realistically be implemented. Its biggest
        issue is that it is not comprehensive enough. This document is barely 2 pages long,
        and for a plan with 20 distinct points, some are only a single sentence. There are no
        concrete action items or steps to achieving any of these goals, just the goals
        themselves.<Reference number={6} /> Furthermore, this plan mainly focuses on immediate next steps and
        what happens after the war, but does not go into any depth on how to maintain
        stability in the region post-war. Without planning for what happens after the hostages
        are returned and the humanitarian aid is distributed, it could easily lead to a
        regression back to a Hamas-like group ruling and more human rights violations.
        Additionally, it does not address how to make Gaza an independent country that relies
        on no foreign powers for aid, or how to ensure that elections and governance are fair
        for all citizens.
      </p>
      <p>
        The United States and Israel have proposed other plans for what to do with the land,
        but none of these plans leave Gaza a sovereign state that does not need to rely on
        foreign nations to keep afloat. One such plan would have Israel annex the Gaza Strip
        as part of Israeli territory. This would eliminate Palestinian governance in the
        region, and would mean that the people of Gaza would not be in charge of many
        important decisions that they could make if they were in control. This plan, while
        benefiting Israel and giving it control over the Strip, is not optimal for the
        citizens of Gaza, and eliminates their sovereignty and independence. Another proposed
        solution is one by American investors and President Trump, which would involve
        redeveloping the Gaza Strip into a “paradise”. This would mean the US and US-based
        companies would rebuild large portions of land to be a more tourism-oriented region,
        and would buy out the land of Palestinians.<Reference number={7} /> While the plan seems at first glance
        to create a better economy and revitalize the strip, it does so at the expense of the
        residents living there and the independence of Gaza as a nation. Both of these plans
        reduce the autonomy of the people living there, which could lead to more hostilities
        and tension. The policy implemented needs to create stability in the region, and
        neither of these solutions will be effective in doing so.
      </p>
      <p>
        To rebuild Gaza and prevent a return to Hamas rule, social services must be rebuilt,
        the police force must be reformed and retrained, and a new government backed by the
        Palestinian Authority must be put in place. The first part of this is social and
        health services, primarily the education and health systems. For education, reform is
        necessary to rebuild and progress, as a disproportionate share of the Gaza population
        is youth, and a foundational education is crucial for a productive population and
        government. During the conflict, many schools were destroyed, and many educators fled
        or were killed in crossfire. This leaves many students without a place to learn or a
        teacher.<Reference number={8} /> Additionally, even before the war, schools were in poor condition. They
        lacked basic supplies, and often, teachers were indoctrinating young children with
        violent ideals from the Hamas regime. These schools became breeding grounds for
        uprisings and for the teaching of false and misleading information to susceptible
        children. To address this, the US should funnel both monetary and in-kind donations to
        the Gaza Strip.<Reference number={9} /> By providing funding and materials for rebuilding these schools
        and helping create a curriculum that doesn’t teach terrorist ideals, the younger
        generation of the region can become educated leaders who can foster stability for the
        rest of the population.
      </p>
      <p>
        After the war with Israel, a large part of the healthcare infrastructure was damaged
        or destroyed, and rebuilding is critical to a healthy population that is not dependent
        on humanitarian aid for basic needs. Many hospitals were taken over as Hamas command
        centers during the war, and many were destroyed in the bombings and violence. This
        left the health system shattered. Rebuilding is critical to a healthy population that
        is not dependent on humanitarian aid for basic needs. Many healthcare professionals
        also fled, leaving a severe deficit in expertise.<Reference number={10} /> The healthcare sector must be
        rebuilt, and the US should play a role in doing so. The government can provide not
        only short-term aid but also the supplies needed to rebuild hospitals and to fund the
        construction of these health centers. In addition, they can provide training and
        education for aspiring doctors and support existing programs to train doctors faster,
        getting them into hospitals and helping people.<Reference number={11} /> By providing this support, the
        US can help rebuild the health system, which is necessary for a productive and
        successful society.
      </p>
      <p>
        A non-Hamas police force and government needs to be rebuilt and reformed, with an
        interim apolitical committee running the country during a transition period from Hamas
        rule to Palestinian Authority control. Hamas is currently the militant force in the
        Gaza Strip, and it has terrorized citizens and publicly executed people.<Reference number={12} /> A
        change is desperately needed in the region's police force, and a new force must be
        created with US aid. The US should commit to providing training resources to the
        Palestinian people and delegating generals and high-ranking military officials to
        serve as advisors to this new force.<Reference number={13} /> This will give the people of Gaza a police
        force dedicated to their safety and allow them to live without fear. In addition, the
        government must be rebuilt to ensure stability. Once Hamas is removed from power, an
        apolitical committee should be appointed to run the region in the interim. They will
        be solely responsible for rebuilding the country and its social services, and will
        oversee all the aforementioned policies and their implementation. The US should offer
        advice and assign policy advisors to sit on this committee and play a role in this
        redevelopment effort. After the country is stable again and the Palestinian Authority
        is reformed, a transition can occur to allow the people of Palestine to control their
        land fully.<Reference number={14} /> The US should fully cooperate with this transition and support the
        government, while allowing for the country's autonomy and freedom. The end goal is for
        the Palestinian people to be independent in their own country, so the US should
        contribute to this by offering advice while not fully taking over the region.
      </p>
      <p>
        To create and maintain stability in the Gaza Strip, a long-term plan must be
        implemented to lead the country to rebuilding and eventual independence from foreign
        aid. The ceasefire is stopping the violence, but not creating stability. To create
        this stability, social services such as education and healthcare must be rebuilt,
        along with the military, to ensure citizens are properly cared for in their home
        country. The eventual goal is independence and autonomy, so the country can make its
        own decisions and reflect the people’s will. When Hamas is removed, and citizens can
        participate in elections and governance, the population will not rebel and will not
        regress to the pre-war state. This plan is for the future, rather than the
        short-sighted plan of Trump’s. While the 20-point plan reduces violence, it does not
        meaningfully address the root cause. If the plan above were implemented, it would make
        the country a more stable and better place to live. This issue is incredibly time
        sensitive, as there is violence across the Middle East; the Gaza Strip could get
        entangled in it if nothing is done right now. The Middle East is a very conflict-prone
        region, with Israel being at the center of many of these conflicts, and rebuilding
        Gaza is one step to making the region less hostile. The US should play a major role in
        doing so and can help rebuild the country, creating much-needed stability and shaping
        it for a better future.
      </p>

      <h2 id="footnotes">Footnotes</h2>
      <ol aria-labelledby="footnotes" className={styles.footnotes}>
        <Footnote number={1}>
          Marco Rubio, "Two-Year Anniversary of October 7th Attaidentify problems with other
          policies, and propose a plan to rebuild the region, leadingck," news release,
          October 7, 2025, accessed March 9, 2026,{" "}
          <ExternalLink href="https://www.state.gov/releases/office-of-the-spokesperson/2025/10/two-year-anniversary-of-october-7th-attack">State Department anniversary statement</ExternalLink>.
          <aside className={styles.editorial}>
            <strong>Web edition note.</strong> The title above contains extra text in the{" "}
            <a href="/writing/postwar-gaza.pdf#page=2">original PDF</a>. See the{" "}
            <a href="#rubio">entry for Marco Rubio</a> in Works Cited.
          </aside>
        </Footnote>
        <Footnote number={2}>
          Anjali Layman, <cite>The Israel-Palestine Conflict Overview: A Two-State
          Solution?</cite>, 1-2, 2024, accessed March 1, 2026,{" "}
          <ExternalLink href="https://cssh.northeastern.edu/internationalcenter/wp-content/uploads/sites/41/2025/05/Layman.pdf">Layman’s conflict overview (PDF)</ExternalLink>.
        </Footnote>
        <Footnote number={3}>
          Delaney Soliday and Shivane Anand, After the Deal, 7-8, December 2025, accessed
          February 22, 2026,{" "}
          <ExternalLink href="https://s3.us-east-1.amazonaws.com/files.cnas.org/documents/After-the-Deal_Final_2025-12-16-155414_qrij.pdf">After the Deal (PDF)</ExternalLink>.
        </Footnote>
        <Footnote number={4}>
          Donald J. Trump, "White House Press Release - President Donald J. Trump's
          Comprehensive Plan to End the Gaza Conflict," news release, September 29, 2025,
          accessed February 22, 2026,{" "}
          <ExternalLink href="https://documents.un.org/doc/undoc/gen/n25/316/36/pdf/n2531636.pdf">Gaza plan in the UN document (PDF)</ExternalLink>. If.
        </Footnote>
        <Footnote number={5}>
          Congressional Research Service, Israel and Hamas Conflict In Brief: Overview, U.S.
          Policy, and Options for Congress, H.R. Rep. No. R47828 (Oct. 4, 2024). Accessed
          February 13, 2026. <ExternalLink href="https://www.congress.gov/crs-product/R47828">Congressional Research Service report R47828</ExternalLink>.
        </Footnote>
        <Footnote number={6}>
          Trump, "White House."
        </Footnote>
        <Footnote number={7}>
          Heba Farouk Mahfouz, "Gaza postwar plan envisions 'voluntary' relocation of entire
          population," <cite>The Washington Post</cite>, September 2, 2025, accessed February
          25, 2026,{" "}
          <ExternalLink href="https://www.washingtonpost.com/national-security/2025/08/31/trump-gaza-plan-riviera-relocation/">Washington Post reporting on relocation</ExternalLink>.
        </Footnote>
        <Footnote number={8}>
          The Global Campaign for Education, "GCE Statement - Education as the Path to
          Recovery for Gaza," news release, November 29, 2025, accessed March 1, 2026,{" "}
          <ExternalLink href="https://campaignforeducation.org/resource/education-as-the-path-to-recovery-for-gaza/">GCE statement on education in Gaza</ExternalLink>.
        </Footnote>
        <Footnote number={9}>
          Soliday and Anand, <cite>After the Deal</cite>, 20.
        </Footnote>
        <Footnote number={10}>
          Sara Halimah and Salmaan Keshavjee, "The Immediate Priorities for Rebuilding Gaza's
          Health System," The Carnegie Endowment for International Peace, last modified
          January 22, 2025, accessed March 1, 2026,{" "}
          <ExternalLink href="https://carnegieendowment.org/emissary/2025/01/gaza-healthcare-rebuilding-priorities">Carnegie analysis of Gaza’s health system</ExternalLink>.
        </Footnote>
        <Footnote number={11}>
          Soliday and Anand, <cite>After the Deal</cite>, 19-20.
        </Footnote>
        <Footnote number={12}>
          Ivana Kottasová, "Masked Hamas fighters seen executing men in Gaza City as the group
          fights with rival powers," <cite>CNN World</cite>, October 14, 2025, accessed March
          9, 2026,{" "}
          <ExternalLink href="https://edition.cnn.com/2025/10/14/middleeast/gaza-public-execution-gaza-city-hamas-intl">CNN reporting from Gaza City</ExternalLink>.
        </Footnote>
        <Footnote number={13}>
          Soliday and Anand, <cite>After the Deal</cite>, 21.
        </Footnote>
        <Footnote number={14}>
          Ibid, 21-22.
        </Footnote>
      </ol>

      <h2 id="works-cited">Works Cited</h2>
      <ul role="list" aria-labelledby="works-cited" className={styles.works}>
        <li>
          Congressional Research Service, Israel and Hamas Conflict In Brief: Overview, U.S.
          Policy, and Options for Congress, H.R. Rep. No. R47828 (Oct. 4, 2024). Accessed
          February 13, 2026. <ExternalLink href="https://www.congress.gov/crs-product/R47828">Congressional Research Service report R47828</ExternalLink>.
        </li>
        <li>
          Farouk Mahfouz, Heba. "Gaza postwar plan envisions 'voluntary' relocation of entire
          population." <cite>The Washington Post</cite>, September 2, 2025. Accessed February
          25, 2026.{" "}
          <ExternalLink href="https://www.washingtonpost.com/national-security/2025/08/31/trump-gaza-plan-riviera-relocation/">Washington Post reporting on relocation</ExternalLink>.
        </li>
        <li>
          The Global Campaign for Education. "GCE Statement - Education as the Path to
          Recovery for Gaza." News release. November 29, 2025. Accessed March 1, 2026.{" "}
          <ExternalLink href="https://campaignforeducation.org/resource/education-as-the-path-to-recovery-for-gaza/">GCE statement on education in Gaza</ExternalLink>.
        </li>
        <li>
          Halimah, Sara, and Salmaan Keshavjee. "The Immediate Priorities for Rebuilding
          Gaza's Health System." The Carnegie Endowment for International Peace. Last modified
          January 22, 2025. Accessed March 1, 2026.{" "}
          <ExternalLink href="https://carnegieendowment.org/emissary/2025/01/gaza-healthcare-rebuilding-priorities">Carnegie analysis of Gaza’s health system</ExternalLink>.
        </li>
        <li>
          Kottasová, Ivana. "Masked Hamas fighters seen executing men in Gaza City as the
          group fights with rival powers." <cite>CNN World</cite>, October 14, 2025. Accessed
          March 9, 2026.{" "}
          <ExternalLink href="https://edition.cnn.com/2025/10/14/middleeast/gaza-public-execution-gaza-city-hamas-intl">CNN reporting from Gaza City</ExternalLink>.
          *
        </li>
        <li>
          Layman, Anjali. <cite>The Israel-Palestine Conflict Overview: A Two-State
          Solution?</cite> 2024. Accessed March 1, 2026.{" "}
          <ExternalLink href="https://cssh.northeastern.edu/internationalcenter/wp-content/uploads/sites/41/2025/05/Layman.pdf">Layman’s conflict overview (PDF)</ExternalLink>.
        </li>
        <li id="rubio" tabIndex={-1}>
          Rubio, Marco. "Two-Year Anniversary of October 7th Attack." News release. October 7,
          2025. Accessed March 9, 2026.{" "}
          <ExternalLink href="https://www.state.gov/releases/office-of-the-spokesperson/2025/10/two-year-anniversary-of-october-7th-attack">State Department anniversary statement</ExternalLink>.
        </li>
        <li>
          Soliday, Delaney, and Shivane Anand. <cite>After the Deal</cite>. December 2025.
          Accessed February 22, 2026.{" "}
          <ExternalLink href="https://s3.us-east-1.amazonaws.com/files.cnas.org/documents/After-the-Deal_Final_2025-12-16-155414_qrij.pdf">After the Deal (PDF)</ExternalLink>.
        </li>
        <li>
          Trump, Donald J. "White House Press Release - President Donald J. Trump's
          Comprehensive Plan to End the Gaza Conflict." News release. September 29, 2025.
          Accessed February 22, 2026.{" "}
          <ExternalLink href="https://documents.un.org/doc/undoc/gen/n25/316/36/pdf/n2531636.pdf">Gaza plan in the UN document (PDF)</ExternalLink>. *
        </li>
      </ul>
    </>
  );
}
