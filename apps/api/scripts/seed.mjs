// Seeds published starter courses. Safe to re-run: courses whose title already exists are skipped.
// Usage: pnpm --filter api db:seed
import { randomUUID } from 'node:crypto';
import pg from 'pg';

for (const file of ['.env', '../web/.env']) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

const mc = (question, options, correct_index, explanation) => ({
  type: 'multiple_choice',
  question,
  options,
  correct_index,
  answer: '',
  explanation,
});

const COURSES = [
  {
    title: 'Who Owns Ghana’s Minerals?',
    code: 'CM-101',
    pillar: 'critical_minerals',
    is_starter: true,
    summary: 'Mineral rights, licences and the role of the state, in plain language with real cases.',
    objective:
      'Explain who owns minerals in Ghana, how mining rights are granted, and where communities can have a say.',
    modules: [
      {
        title: 'Minerals belong to the people',
        lessons: [
          {
            title: 'What the Constitution says',
            content:
              '## Vested in the President, in trust for the people\n\nArticle 257(6) of the 1992 Constitution says every mineral in its natural state in Ghana is the property of the Republic and is **vested in the President on behalf of, and in trust for, the people of Ghana**.\n\nThis means:\n\n- Owning the land does not mean owning the gold under it.\n- Anyone who mines needs a right granted by the state.\n- The state must manage minerals for the benefit of all Ghanaians.',
          },
          {
            title: 'The Minerals and Mining Act, 2006 (Act 703)',
            content:
              '## The main mining law\n\nAct 703 sets out how mineral rights are granted, renewed and cancelled. The **Minerals Commission** advises the Minister and monitors the sector.\n\nKey rights under the Act:\n\n- **Reconnaissance licence**: an early search over a wide area.\n- **Prospecting licence**: detailed exploration to prove a deposit.\n- **Mining lease**: the right to extract and sell minerals.\n- **Small-scale mining licence**: reserved for Ghanaians, for smaller areas.',
          },
        ],
      },
      {
        title: 'Communities and mining rights',
        lessons: [
          {
            title: 'Landowners, compensation and resettlement',
            content:
              '## When a mine arrives\n\nLandowners and lawful occupiers affected by mining are entitled to **compensation** for disturbance, lost crops and lost land use. Where people must move, the company must plan **resettlement** with them.\n\nAsk: who negotiated the compensation rates, and were they published?',
          },
          {
            title: 'Where to raise a concern',
            content:
              '## Your options\n\n- Your **District Assembly** and Assembly Member.\n- The **Minerals Commission** district or regional office.\n- The **Environmental Protection Agency** for pollution.\n- **CHRAJ** for abuse of power or rights violations.\n\nWrite down dates, names and photos. A clear record makes a complaint much harder to ignore.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Under the 1992 Constitution, minerals in their natural state belong to…',
        [
          'The landowner',
          'The Republic, held in trust for the people',
          'The mining company',
          'The chief of the area',
        ],
        1,
        'Article 257(6) vests minerals in the President on behalf of the people.',
      ),
      mc(
        'Which law is Ghana’s main mining statute?',
        ['Act 703', 'Act 936', 'Act 989', 'Act 490'],
        0,
        'The Minerals and Mining Act, 2006 is Act 703.',
      ),
      mc(
        'Which right lets a company extract and sell minerals?',
        ['Reconnaissance licence', 'Prospecting licence', 'Mining lease', 'Building permit'],
        2,
        'Only a mining lease allows extraction and sale at scale.',
      ),
      mc(
        'Small-scale mining licences are reserved for…',
        ['Foreign investors', 'Ghanaian citizens', 'District Assemblies', 'Any registered company'],
        1,
        'Act 703 reserves small-scale mining for Ghanaians.',
      ),
      mc(
        'Which body advises the Minister and monitors the mining sector?',
        ['Bank of Ghana', 'Minerals Commission', 'Electoral Commission', 'Ghana Health Service'],
        1,
        'The Minerals Commission regulates and monitors mining.',
      ),
    ],
  },
  {
    title: 'Tracking Mineral Royalties to Your District',
    code: 'CM-201',
    pillar: 'critical_minerals',
    summary:
      'Follow the money from the mine gate to the district: royalties, the Mineral Development Fund and what you can ask for.',
    objective: 'Trace how mining royalties are shared and find out what your district received.',
    modules: [
      {
        title: 'Where royalties go',
        lessons: [
          {
            title: 'What a royalty is',
            content:
              '## A payment for taking a shared resource\n\nA **royalty** is a percentage of the value of minerals produced, paid to the state. It is separate from corporate income tax and is due even when a mine makes no profit.',
          },
          {
            title: 'The Mineral Development Fund',
            content:
              '## Act 912\n\nThe **Minerals Development Fund Act, 2016 (Act 912)** sets aside a share of mineral royalties for mining areas. Part goes to District Assemblies, traditional authorities and stools in mining communities, and part supports local development projects.\n\nAsk your District Assembly what it received and what it was spent on.',
          },
        ],
      },
      {
        title: 'Asking the right questions',
        lessons: [
          {
            title: 'Reading a district budget for mining income',
            content:
              '## Look for these lines\n\n- Mineral royalty receipts\n- Mineral Development Fund transfers\n- Projects listed as funded by mining revenue\n\nCompare what was planned with what was spent in the annual report.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'A royalty is paid…',
        [
          'Only when the mine makes a profit',
          'As a share of the value of minerals produced',
          'By the district to the mine',
          'Once, when the licence is granted',
        ],
        1,
        'Royalties are based on production value, not profit.',
      ),
      mc(
        'Which act created the Mineral Development Fund?',
        ['Act 912', 'Act 703', 'Act 815', 'Act 989'],
        0,
        'The Minerals Development Fund Act, 2016 is Act 912.',
      ),
      mc(
        'Who can tell you what MDF money your district received?',
        ['The District Assembly', 'A private bank', 'A mining equipment supplier', 'No one; it is secret'],
        0,
        'District Assemblies receive and account for MDF transfers.',
      ),
      mc(
        'Royalties are different from corporate income tax because…',
        [
          'They are optional',
          'They are due even without profit',
          'They are paid to chiefs only',
          'They go abroad',
        ],
        1,
        'Royalties are due on production regardless of profit.',
      ),
      mc(
        'Where can you compare planned and actual mining spending?',
        [
          'The district’s budget and annual report',
          'A company advert',
          'Social media rumours',
          'A licence certificate',
        ],
        0,
        'Budgets show plans; annual reports show what happened.',
      ),
    ],
  },
  {
    title: 'Reading the National Budget',
    code: 'PF-101',
    pillar: 'public_finance',
    is_starter: true,
    summary: 'Learn where money comes from, where it goes and how to spot what is missing.',
    objective: 'Read the national budget statement and find the figures that matter to your community.',
    modules: [
      {
        title: 'How the budget works',
        lessons: [
          {
            title: 'The budget cycle',
            content:
              '## Four stages\n\n1. **Preparation**: ministries submit estimates.\n2. **Approval**: the Minister for Finance presents the budget to Parliament, usually in November, and Parliament passes the Appropriation Act.\n3. **Execution**: money is released and spent.\n4. **Audit**: the Auditor-General checks how it was spent and reports to Parliament.',
          },
          {
            title: 'Revenue: where the money comes from',
            content:
              '## Main sources\n\n- Taxes (income tax, VAT, import duties)\n- Oil and mineral revenues\n- Grants and loans\n\nWatch the gap between revenue and spending: that is the **deficit**, usually covered by borrowing.',
          },
        ],
      },
      {
        title: 'Finding what matters to you',
        lessons: [
          {
            title: 'Spending by sector and district',
            content:
              '## Follow one line\n\nPick one service you use, like a clinic or a school. Find its ministry in the budget, note the allocation, then check next year whether the money was actually released.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Who presents the national budget to Parliament?',
        [
          'The Chief Justice',
          'The Minister for Finance',
          'The Auditor-General',
          'The Electoral Commissioner',
        ],
        1,
        'The Minister for Finance presents the budget statement.',
      ),
      mc(
        'Which law authorises government spending each year?',
        ['The Appropriation Act', 'The Mining Act', 'The Local Governance Act', 'The RTI Act'],
        0,
        'Parliament passes an Appropriation Act to approve spending.',
      ),
      mc(
        'The deficit is…',
        ['Money saved', 'Spending above revenue', 'A type of tax', 'Foreign aid'],
        1,
        'A deficit is when spending exceeds revenue.',
      ),
      mc(
        'Who audits government spending?',
        ['The Auditor-General', 'The Minister for Finance', 'The President', 'A private bank'],
        0,
        'The Auditor-General audits public accounts and reports to Parliament.',
      ),
      mc(
        'A good way to track the budget is to…',
        [
          'Follow one allocation from plan to release',
          'Read only the headlines',
          'Ignore audit reports',
          'Wait for elections',
        ],
        0,
        'Following a single line shows whether promises became spending.',
      ),
    ],
  },
  {
    title: 'The Common Fund, Explained',
    code: 'PF-201',
    pillar: 'public_finance',
    summary: 'How the District Assemblies Common Fund is shared and how to check your assembly’s share.',
    objective: 'Explain the DACF formula and check how your assembly used its allocation.',
    modules: [
      {
        title: 'What the DACF is',
        lessons: [
          {
            title: 'A constitutional share of revenue',
            content:
              '## Article 252\n\nThe Constitution requires Parliament to allocate **not less than five percent** of total national revenue to the **District Assemblies Common Fund**. It is shared among assemblies using a formula Parliament approves each year.',
          },
          {
            title: 'The sharing formula',
            content:
              '## What drives your share\n\nThe formula weighs factors such as **need**, **population**, **equalising** and **responsiveness** (how well an assembly raises its own revenue). The weights change, so check the latest approved formula.',
          },
        ],
      },
      {
        title: 'Checking your assembly',
        lessons: [
          {
            title: 'Questions to ask',
            content:
              '## At a town hall or by letter\n\n- How much DACF did we receive this year, and when?\n- Which projects did it fund?\n- How much was deducted at source, and for what?',
          },
        ],
      },
    ],
    questions: [
      mc(
        'The Constitution sets the DACF at no less than…',
        ['1% of revenue', '5% of revenue', '20% of revenue', '50% of revenue'],
        1,
        'Article 252 sets a floor of 5% of total revenue.',
      ),
      mc(
        'Who approves the DACF sharing formula?',
        ['Parliament', 'Each chief', 'The Minerals Commission', 'A private auditor'],
        0,
        'Parliament approves the formula every year.',
      ),
      mc(
        'Which is a factor in the formula?',
        ['Need', 'Football results', 'Rainfall only', 'Number of churches'],
        0,
        'Need is one of the core factors.',
      ),
      mc(
        '“Deducted at source” means…',
        ['Money taken off before it reaches the assembly', 'A tax on traders', 'A loan', 'A bonus'],
        0,
        'Some DACF is spent centrally before release.',
      ),
      mc(
        'Where should you ask about DACF projects?',
        ['Your District Assembly', 'A mining company', 'A radio DJ', 'Nowhere'],
        0,
        'Assemblies must account for DACF spending.',
      ),
    ],
  },
  {
    title: 'Your District Assembly, Explained',
    code: 'SG-101',
    pillar: 'subnational_governance',
    summary: 'Who runs your district, what they decide and how you can take part.',
    objective: 'Name the parts of local government in Ghana and how citizens can influence them.',
    modules: [
      {
        title: 'How local government is organised',
        lessons: [
          {
            title: 'The Local Governance Act, 2016 (Act 936)',
            content:
              '## Three levels\n\nAct 936 sets up **Metropolitan, Municipal and District Assemblies** (MMDAs). Below them sit sub-metropolitan, urban, town, zonal and area councils, and **Unit Committees** closest to the community.',
          },
          {
            title: 'Who is in the Assembly',
            content:
              '## Members\n\n- **Assembly Members** elected by each electoral area.\n- Members appointed by the President in consultation with traditional authorities and interest groups.\n- The **District Chief Executive** (DCE).\n- The Member(s) of Parliament for the area, without voting rights.\n\nThe **Presiding Member** chairs Assembly meetings.',
          },
        ],
      },
      {
        title: 'Taking part',
        lessons: [
          {
            title: 'Meetings, plans and fee-fixing',
            content:
              '## Ways in\n\n- Attend public hearings on the **Medium-Term Development Plan** and budget.\n- Comment on the **fee-fixing resolution** before market tolls and permits change.\n- Meet your Assembly Member before Assembly sessions.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Which act governs local government in Ghana?',
        ['Act 936', 'Act 703', 'Act 989', 'Act 912'],
        0,
        'The Local Governance Act, 2016 is Act 936.',
      ),
      mc(
        'Who chairs Assembly meetings?',
        ['The Presiding Member', 'The DCE', 'The MP', 'The Regional Minister'],
        0,
        'The Presiding Member chairs meetings.',
      ),
      mc(
        'The structure closest to the community is…',
        ['The Unit Committee', 'Parliament', 'The Supreme Court', 'The Council of State'],
        0,
        'Unit Committees are the lowest tier.',
      ),
      mc(
        'Can the area MP vote in the Assembly?',
        ['Yes', 'No', 'Only on budgets', 'Only on Fridays'],
        1,
        'MPs are members without voting rights.',
      ),
      mc(
        'A fee-fixing resolution sets…',
        ['Local tolls, fees and permits', 'National tax rates', 'Exchange rates', 'Mining royalties'],
        0,
        'Assemblies fix local fees by resolution.',
      ),
    ],
  },
  {
    title: 'How Unit Committees Work',
    code: 'SG-102',
    pillar: 'subnational_governance',
    summary: 'The smallest unit of local government, and the easiest one to get involved in.',
    objective: 'Describe what a Unit Committee does and how to work with yours.',
    modules: [
      {
        title: 'The basics',
        lessons: [
          {
            title: 'What a Unit Committee is for',
            content:
              '## Close to home\n\nUnit Committees help with **public education**, **sanitation**, **community projects** and **revenue mobilisation** in their area, and carry community concerns up to the Assembly.',
          },
          {
            title: 'Working with your committee',
            content:
              '## Practical steps\n\n- Find out who your Unit Committee members are.\n- Ask when and where they meet.\n- Bring one clear issue with evidence, not a long list.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Unit Committees mainly…',
        [
          'Link communities to the Assembly',
          'Run the national budget',
          'Grant mining leases',
          'Appoint judges',
        ],
        0,
        'They are the bridge between residents and the Assembly.',
      ),
      mc(
        'Which is a typical Unit Committee task?',
        ['Sanitation and community projects', 'Printing money', 'Foreign policy', 'Licensing mines'],
        0,
        'Sanitation and local projects are core tasks.',
      ),
      mc(
        'The best way to raise an issue is…',
        [
          'One clear issue with evidence',
          'A long list without detail',
          'Only on social media',
          'Anonymously, without facts',
        ],
        0,
        'Focused, evidenced issues get action.',
      ),
      mc(
        'Unit Committees sit…',
        ['Below the District Assembly', 'Above Parliament', 'Inside the Supreme Court', 'Outside government'],
        0,
        'They are the lowest tier under the Assembly.',
      ),
      mc(
        'Unit Committees can help with…',
        ['Revenue mobilisation', 'Declaring war', 'Setting interest rates', 'Issuing passports'],
        0,
        'They support local revenue collection.',
      ),
    ],
  },
  {
    title: 'Reading an Environmental Impact Statement',
    code: 'CE-101',
    pillar: 'climate_environment',
    is_starter: true,
    summary: 'What an EIA covers, where to find one and how to comment before a project is approved.',
    objective: 'Find, read and comment on an environmental impact statement for a project near you.',
    modules: [
      {
        title: 'The EIA process',
        lessons: [
          {
            title: 'Why EIAs exist',
            content:
              '## Look before you dig\n\nUnder the **Environmental Assessment Regulations, 1999 (LI 1652)**, many projects, including mines, need **EPA** approval before they start. Large ones must produce an **Environmental Impact Statement** (EIS) that predicts effects on water, land, air and people.',
          },
          {
            title: 'Public hearings',
            content:
              '## Your chance to speak\n\nFor significant projects the EPA can hold **public hearings** in affected communities. The draft EIS should be available to read beforehand, often at the District Assembly.',
          },
        ],
      },
      {
        title: 'Reading the statement',
        lessons: [
          {
            title: 'Five sections to read first',
            content:
              '## Start here\n\n1. Project description and location map\n2. Baseline: water, land and livelihoods today\n3. Predicted impacts\n4. Mitigation measures and who pays\n5. Monitoring plan and reporting dates\n\nIf mitigation has no budget or no named owner, ask why.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Which agency approves environmental permits in Ghana?',
        ['The EPA', 'The Electoral Commission', 'The Bank of Ghana', 'GRA'],
        0,
        'The Environmental Protection Agency issues permits.',
      ),
      mc(
        'Which regulations set out the EIA process?',
        ['LI 1652', 'Act 989', 'Act 936', 'Act 815'],
        0,
        'The Environmental Assessment Regulations, 1999 are LI 1652.',
      ),
      mc(
        'The “baseline” section describes…',
        ['Conditions before the project', 'The company’s profits', 'Election results', 'Staff salaries'],
        0,
        'The baseline records conditions before work starts.',
      ),
      mc(
        'Where is a draft EIS often available?',
        ['At the District Assembly', 'Only abroad', 'Nowhere', 'At the police station only'],
        0,
        'Drafts are often placed at the Assembly for the public.',
      ),
      mc(
        'A warning sign in a mitigation plan is…',
        ['No budget or named owner', 'A clear timetable', 'A monitoring plan', 'Community consultation'],
        0,
        'Mitigation without money or ownership rarely happens.',
      ),
    ],
  },
  {
    title: 'Asking for Information That Counts',
    code: 'AI-101',
    pillar: 'access_to_information',
    summary: 'Write a Right to Information request and follow up when no one replies.',
    objective: 'Write an RTI request, track the deadline and appeal if it is refused.',
    modules: [
      {
        title: 'Your right to know',
        lessons: [
          {
            title: 'The Right to Information Act, 2019 (Act 989)',
            content:
              '## Information belongs to the public\n\nAct 989 gives every person the right to request information held by public institutions, and some private bodies that use public money. Institutions must name an **information officer** to handle requests.',
          },
          {
            title: 'Writing a request that gets answered',
            content:
              '## Be specific\n\n- Name the document or data you want.\n- Give a date range.\n- Say how you want it (copy, email, inspection).\n- Keep a dated copy of your request.\n\nInstitutions generally have **14 days** to respond, which can be extended in some cases.',
          },
        ],
      },
      {
        title: 'When the answer is no',
        lessons: [
          {
            title: 'Reviews and appeals',
            content:
              '## Next steps\n\n1. Ask the head of the institution for an **internal review**.\n2. If still refused, apply to the **Right to Information Commission**.\n3. As a last resort, go to the High Court.\n\nKeep every letter and note every date.',
          },
        ],
      },
    ],
    questions: [
      mc(
        'Which law gives Ghanaians the right to request public information?',
        ['Act 989', 'Act 703', 'Act 912', 'Act 936'],
        0,
        'The Right to Information Act, 2019 is Act 989.',
      ),
      mc(
        'How long do institutions generally have to respond?',
        ['14 days', '1 year', '6 months', 'No limit'],
        0,
        'The default response time is 14 days.',
      ),
      mc(
        'Who handles RTI requests inside an institution?',
        ['The information officer', 'The security guard', 'The receptionist only', 'The MP'],
        0,
        'Each institution designates an information officer.',
      ),
      mc(
        'If an internal review fails, you can apply to…',
        ['The RTI Commission', 'The Minerals Commission', 'The Electoral Commission', 'A bank'],
        0,
        'The RTI Commission hears appeals.',
      ),
      mc(
        'A strong request…',
        [
          'Names the document and a date range',
          'Asks for “everything”',
          'Has no date',
          'Is sent without a copy kept',
        ],
        0,
        'Specific requests are faster and harder to refuse.',
      ),
    ],
  },
];

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query('begin');
  let added = 0;
  for (const c of COURSES) {
    const { rowCount } = await client.query('select 1 from courses where title = $1', [c.title]);
    if (rowCount) continue;
    const courseId = randomUUID();
    let order = 1;
    let minutes = 0;
    const lessons = [];
    c.modules.forEach((m, mi) => {
      const moduleId = randomUUID();
      lessons.push(['module', moduleId, m.title, mi + 1]);
      for (const l of m.lessons) {
        const duration = 8 + ((order * 3) % 7);
        minutes += duration;
        lessons.push(['lesson', randomUUID(), l, moduleId, order++, duration]);
      }
    });
    await client.query(
      `insert into courses (id, created_by, title, code, pillar, summary, objective, language, duration_minutes,
         status, is_starter, pass_mark, scope)
       values ($1, 'Africa Civic Commons', $2, $3, $4, $5, $6, 'English', $7, 'published', $8, 70, 'general')`,
      [courseId, c.title, c.code, c.pillar, c.summary, c.objective, minutes, !!c.is_starter],
    );
    for (const row of lessons) {
      if (row[0] === 'module') {
        await client.query('insert into modules (id, course_id, title, "order") values ($1, $2, $3, $4)', [
          row[1],
          courseId,
          row[2],
          row[3],
        ]);
      } else {
        const [, id, l, moduleId, ord, duration] = row;
        await client.query(
          `insert into lessons (id, course_id, module_id, title, "order", content, duration_minutes)
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [id, courseId, moduleId, l.title, ord, l.content, duration],
        );
      }
    }
    await client.query('insert into quizzes (id, course_id, title, questions) values ($1, $2, $3, $4)', [
      randomUUID(),
      courseId,
      `${c.title} Final Quiz`,
      JSON.stringify(c.questions),
    ]);
    added++;
  }
  await client.query('commit');
  console.log(`Seeded ${added} course(s); ${COURSES.length - added} already existed.`);
} catch (e) {
  await client.query('rollback');
  throw e;
} finally {
  await client.end();
}
