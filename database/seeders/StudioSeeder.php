<?php

namespace Database\Seeders;

use App\Models\Award;
use App\Models\Category;
use App\Models\JournalPost;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Populates the studio with a full body of demonstration content so the site
 * can be reviewed end to end. The practice is based in Yaoundé, and the work
 * is written around Cameroon's climate and materials: heavy rain, strong sun,
 * laterite, and timber from the Western Highlands.
 *
 * Every record carries a `fr` block alongside its English copy — the site is
 * published in both languages, and seeded content that only exists in English
 * makes the French half of the site look broken. French sits next to the
 * English it translates rather than in a parallel file, so the two cannot
 * silently drift apart.
 *
 * The studio is in a francophone country, so the French here is the register
 * a Cameroonian practice would actually publish in, not a literal gloss.
 */
class StudioSeeder extends Seeder
{
    public function run(): void
    {
        $this->settings();
        $categories = $this->categories();
        $team = $this->team();
        $this->services();
        $projects = $this->projects($categories);
        $this->awards($projects);
        $this->testimonials($projects);
        $this->journal($team);
    }

    private function settings(): void
    {
        SiteSetting::current()->update([
            'studio_name' => 'Architect Magiques',
            'tagline' => 'An architecture and interiors studio in Yaoundé, working between climate, landscape and material.',
            'founded_year' => '2009',
            'manifesto' => 'We design buildings that age well in an equatorial climate — shaded, ventilated, and built from what the ground and the forest already offer. Every project begins with the rain, the sun and the slope, and ends with something that feels as though it was always there.',
            'about' => "Architect Magiques was founded in Yaoundé in 2009 around a simple conviction: that architecture here is at its best when it answers the climate rather than fighting it. We are interested in deep verandas, cross-ventilation, roofs that carry water away properly, and walls that hold the cool of the night into the afternoon.\n\nThe studio works across scales, from a single house on a Yaoundé hillside to a civic masterplan on the Wouri, and across Cameroon and the wider Gulf of Guinea. We build with compressed laterite blocks, sapelli and iroko from certified concessions in the East, and terracotta fired within a day's drive of most of our sites.\n\nWe keep the practice deliberately small so that a partner leads every commission from the first site visit to the final snag. Nothing is handed down the line. Our work has been recognised by the Africa Architecture Awards, the Aga Khan Award for Architecture and the RIBA, but the measure we care about is quieter — whether a building is still working, still loved, and still dry, twenty rainy seasons on.",
            'email' => 'studio@architectmagiques.cm',
            'phone' => '+237 6 55 40 12 80',
            'address' => "Rue 1.751, Bastos\nBP 12480",
            'city' => 'Yaoundé',
            'country' => 'Cameroon',
            'opening_hours' => 'Monday–Friday, 08:00–17:00 WAT',
            'instagram_url' => 'https://instagram.com/architectmagiques',
            'linkedin_url' => 'https://linkedin.com/company/architectmagiques',
            'pinterest_url' => 'https://pinterest.com/architectmagiques',
            'stats' => [
                ['value' => '120+', 'label' => 'Projects delivered'],
                ['value' => '14', 'label' => 'Awards & honours'],
                ['value' => '16', 'label' => 'Years in practice'],
                ['value' => '6', 'label' => 'Countries built in'],
            ],
            'meta_title' => 'Architect Magiques — Architecture Studio, Yaoundé',
            'meta_description' => 'A Yaoundé architecture and interiors studio designing shaded, durable buildings rooted in Cameroon’s climate, landscape and materials.',

            'translations' => [
                'fr' => [
                    'tagline' => 'Un atelier d’architecture et d’intérieurs à Yaoundé, à la rencontre du climat, du paysage et de la matière.',
                    'manifesto' => 'Nous concevons des bâtiments qui vieillissent bien sous un climat équatorial — ombragés, ventilés, bâtis avec ce que le sol et la forêt offrent déjà. Chaque projet commence par la pluie, le soleil et la pente, et aboutit à quelque chose qui semble avoir toujours été là.',
                    'about' => "Architect Magiques a été fondé à Yaoundé en 2009 autour d’une conviction simple : ici, l’architecture est à son meilleur lorsqu’elle répond au climat plutôt que de le combattre. Nous nous intéressons aux vérandas profondes, à la ventilation traversante, aux toitures qui évacuent réellement l’eau, et aux murs qui gardent la fraîcheur de la nuit jusqu’en milieu d’après-midi.\n\nL’atelier travaille à toutes les échelles, de la maison isolée sur une colline de Yaoundé au plan directeur civique sur le Wouri, au Cameroun comme dans l’ensemble du golfe de Guinée. Nous bâtissons en blocs de latérite compressée, en sapelli et en iroko issus de concessions certifiées de l’Est, et en terre cuite produite à moins d’une journée de route de la plupart de nos chantiers.\n\nNous gardons délibérément une structure réduite pour qu’un associé porte chaque commande, de la première visite de site à la levée des dernières réserves. Rien n’est délégué en aval. Notre travail a été distingué par les Africa Architecture Awards, le prix Aga Khan d’architecture et le RIBA, mais la mesure qui nous importe est plus discrète : savoir si un bâtiment fonctionne encore, est encore aimé, et encore sec, vingt saisons des pluies plus tard.",
                    'opening_hours' => 'Lundi–vendredi, 08h00–17h00 WAT',
                    'stats' => [
                        ['value' => '120+', 'label' => 'Projets livrés'],
                        ['value' => '14', 'label' => 'Prix et distinctions'],
                        ['value' => '16', 'label' => 'Ans de pratique'],
                        ['value' => '6', 'label' => 'Pays de réalisation'],
                    ],
                    'meta_title' => 'Architect Magiques — Atelier d’architecture, Yaoundé',
                    'meta_description' => 'Atelier d’architecture et d’intérieurs à Yaoundé, concevant des bâtiments ombragés et durables, ancrés dans le climat, le paysage et les matériaux du Cameroun.',
                ],
            ],
        ]);
    }

    /** @return array<string, Category> */
    private function categories(): array
    {
        $rows = [
            [
                'Residential', 'Houses, apartments and the rooms people actually live in.',
                'Résidentiel', 'Maisons, appartements et les pièces où l’on vit vraiment.',
            ],
            [
                'Cultural', 'Museums, halls and buildings that hold a public collection.',
                'Culturel', 'Musées, halles et bâtiments qui abritent une collection publique.',
            ],
            [
                'Hospitality', 'Hotels, lodges and places designed around welcome.',
                'Hôtellerie', 'Hôtels, lodges et lieux pensés autour de l’accueil.',
            ],
            [
                'Workplace', 'Studios and offices built for concentration.',
                'Lieux de travail', 'Ateliers et bureaux construits pour la concentration.',
            ],
            [
                'Public Realm', 'Squares, landscapes and the space between buildings.',
                'Espace public', 'Places, paysages et l’espace entre les bâtiments.',
            ],
            [
                'Interiors', 'Fit-outs and refurbishments at the scale of the hand.',
                'Intérieurs', 'Aménagements et rénovations à l’échelle de la main.',
            ],
        ];

        $categories = [];

        foreach ($rows as $i => [$name, $description, $nameFr, $descriptionFr]) {
            $categories[$name] = Category::updateOrCreate(
                // The slug is derived from the English name and stays put in
                // both languages — it is the ?category= filter value.
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'description' => $description,
                    'sort_order' => $i,
                    'translations' => ['fr' => ['name' => $nameFr, 'description' => $descriptionFr]],
                ],
            );
        }

        return $categories;
    }

    /** @return array<int, TeamMember> */
    private function team(): array
    {
        $rows = [
            [
                'Nadège Mbarga', 'Founding Partner',
                'Nadège founded the studio in 2009 after a decade between Douala and Lisbon. She leads the practice’s cultural and civic work and teaches a graduate studio at the École Nationale Supérieure Polytechnique in Yaoundé.',
                ['DPLG Architecte', 'RIBA International Fellow'],
                'Associée fondatrice',
                'Nadège a fondé l’atelier en 2009 après une décennie partagée entre Douala et Lisbonne. Elle dirige les projets culturels et civiques de l’agence et enseigne en master à l’École Nationale Supérieure Polytechnique de Yaoundé.',
                ['Architecte DPLG', 'RIBA International Fellow'],
            ],
            [
                'Serge Ondoua', 'Partner, Design',
                'Serge joined in 2012 and oversees the residential portfolio. He is preoccupied with timber, deep shade, and the stubborn problem of the well-proportioned staircase.',
                ['MArch, ENSA Paris-Belleville', 'Ordre National des Architectes du Cameroun'],
                'Associé, conception',
                'Serge a rejoint l’atelier en 2012 et pilote le portefeuille résidentiel. Il est préoccupé par le bois, l’ombre profonde, et l’obstiné problème de l’escalier bien proportionné.',
                ['MArch, ENSA Paris-Belleville', 'Ordre National des Architectes du Cameroun'],
            ],
            [
                'Aminatou Njoya', 'Partner, Delivery',
                'Aminatou runs technical delivery and site work. She has led complex heritage refurbishments across the Western Highlands, including two years on the Foumban palace precinct.',
                ['HMONP', 'Heritage Conservation Accreditation'],
                'Associée, réalisation',
                'Aminatou dirige la production technique et le suivi de chantier. Elle a mené des réhabilitations patrimoniales complexes dans les Hautes Terres de l’Ouest, dont deux ans sur l’enceinte du palais de Foumban.',
                ['HMONP', 'Accréditation en conservation du patrimoine'],
            ],
            [
                'Yannick Essomba', 'Associate, Interiors',
                'Yannick leads the interiors team, working closely with joiners in Douala and Bafoussam to keep detailing in the hands of people who can actually build it.',
                ['MA Interior Architecture, ENSAG'],
                'Associé, intérieurs',
                'Yannick dirige l’équipe intérieurs et travaille au plus près des menuisiers de Douala et de Bafoussam, pour que le détail reste entre les mains de ceux qui savent le fabriquer.',
                ['MA Architecture d’intérieur, ENSAG'],
            ],
            [
                'Clarisse Fotso', 'Associate, Landscape',
                'Clarisse connects the studio’s buildings to their ground — planting, water management, and the slow work of letting a site settle back around a new structure.',
                ['MLA, University of Cape Town'],
                'Associée, paysage',
                'Clarisse relie les bâtiments de l’atelier à leur sol — plantations, gestion de l’eau, et le lent travail qui consiste à laisser un site se refermer autour d’une construction neuve.',
                ['MLA, University of Cape Town'],
            ],
        ];

        $team = [];

        foreach ($rows as $i => [$name, $role, $bio, $quals, $roleFr, $bioFr, $qualsFr]) {
            $slug = Str::slug($name);

            $team[] = TeamMember::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'role' => $role,
                    'bio' => $bio,
                    'photo' => "team/{$slug}.jpg",
                    'qualifications' => $quals,
                    'email' => Str::slug(Str::before($name, ' ')).'@architectmagiques.cm',
                    'linkedin_url' => 'https://linkedin.com/in/'.$slug,
                    'is_published' => true,
                    'sort_order' => $i,
                    // The person's name is not translated; their title and
                    // biography are.
                    'translations' => ['fr' => [
                        'role' => $roleFr,
                        'bio' => $bioFr,
                        'qualifications' => $qualsFr,
                    ]],
                ],
            );
        }

        return $team;
    }

    private function services(): void
    {
        $rows = [
            [
                '01', 'Feasibility & Site Strategy',
                'Before anything is drawn, we test what a site can carry — drainage, orientation, tenure, budget and risk — and tell you plainly whether the project is worth pursuing.',
                '<p>A short, intense phase that saves months later. We survey the site, interrogate the planning and land-tenure context, and model two or three fundamentally different strategies rather than polishing a single assumption.</p><p>On sloping Yaoundé sites, where water is the first constraint, this phase usually decides the whole project.</p>',
                ['Site and context appraisal', 'Drainage and slope analysis', 'Land tenure and permit risk', 'Massing options study', 'Order-of-cost estimate'],

                'Faisabilité & stratégie de site',
                'Avant tout dessin, nous éprouvons ce qu’un terrain peut porter — drainage, orientation, foncier, budget et risques — et vous disons franchement si le projet mérite d’être poursuivi.',
                '<p>Une phase courte et intense qui fait gagner des mois par la suite. Nous relevons le site, interrogeons le contexte réglementaire et foncier, et modélisons deux ou trois stratégies fondamentalement différentes plutôt que de polir une seule hypothèse.</p><p>Sur les terrains en pente de Yaoundé, où l’eau est la première contrainte, cette phase décide généralement de tout le projet.</p>',
                ['Diagnostic de site et de contexte', 'Analyse du drainage et de la pente', 'Risques fonciers et d’autorisation', 'Étude de volumétries', 'Estimation d’enveloppe'],
            ],
            [
                '02', 'Concept & Schematic Design',
                'The architecture is decided here — the plan, the section, the shade. Everything afterwards is a matter of resolution.',
                '<p>We work in physical models and hand section drawings before we touch a 3D model, because the section is where buildings are won or lost — and in this climate the section is what makes a room habitable at two in the afternoon.</p><p>Expect strong opinions, offered early and openly, and at least one option you did not ask for.</p>',
                ['Concept design package', 'Physical study models', 'Key sections and plans', 'Material palette', 'Client design workshops'],

                'Esquisse & avant-projet',
                'L’architecture se décide ici — le plan, la coupe, l’ombre. Tout le reste n’est qu’une question de résolution.',
                '<p>Nous travaillons en maquettes physiques et en coupes dessinées à la main avant de toucher à un modèle 3D, parce que c’est en coupe que les bâtiments se gagnent ou se perdent — et sous ce climat, c’est la coupe qui rend une pièce habitable à quatorze heures.</p><p>Attendez-vous à des avis tranchés, formulés tôt et ouvertement, et à au moins une option que vous n’aviez pas demandée.</p>',
                ['Dossier d’esquisse', 'Maquettes d’étude', 'Coupes et plans principaux', 'Palette de matériaux', 'Ateliers de conception avec le maître d’ouvrage'],
            ],
            [
                '03', 'Permits & Approvals',
                'We prepare, submit and defend the application, and manage the conversation with the commune, MINDUH and heritage bodies.',
                '<p>Consent is a design problem as much as an administrative one. We have a strong record in sensitive and protected contexts, where the argument matters as much as the drawing.</p>',
                ['Full application package', 'Design statement', 'Heritage and townscape input', 'Pre-application negotiation', 'Community consultation'],

                'Autorisations & instruction',
                'Nous préparons, déposons et défendons le dossier, et menons le dialogue avec la commune, le MINDUH et les services du patrimoine.',
                '<p>L’autorisation est autant un problème de conception qu’une affaire administrative. Nous avons une solide expérience des contextes sensibles et protégés, où l’argumentaire compte autant que le dessin.</p>',
                ['Dossier de demande complet', 'Notice architecturale', 'Volet patrimoine et paysage urbain', 'Négociation préalable au dépôt', 'Concertation avec les riverains'],
            ],
            [
                '04', 'Technical Design & Delivery',
                'Detailed drawings, specification, tender and site supervision — carrying the design intent all the way to the finished building.',
                '<p>Our technical package is drawn to be built, not to be admired, and specified around what is genuinely available in Douala and Yaoundé rather than what looks good in a catalogue.</p><p>We stay on site through construction because that is where the last twenty per cent of quality is decided.</p>',
                ['Technical drawing package', 'Specification and schedules', 'Tender management', 'Site supervision', 'Handover and defects support'],

                'Études d’exécution & chantier',
                'Plans de détail, descriptif, appel d’offres et suivi de chantier — pour porter l’intention de projet jusqu’au bâtiment livré.',
                '<p>Notre dossier technique est dessiné pour être construit, pas pour être admiré, et prescrit à partir de ce qui est réellement disponible à Douala et à Yaoundé plutôt que de ce qui rend bien sur un catalogue.</p><p>Nous restons présents sur le chantier, parce que c’est là que se joue le dernier quart de la qualité.</p>',
                ['Dossier de plans d’exécution', 'Descriptif et tableaux', 'Conduite de l’appel d’offres', 'Direction de chantier', 'Réception et levée des réserves'],
            ],
            [
                '05', 'Interiors & Furniture',
                'Rooms, joinery, lighting and loose furniture — designed with the building rather than applied to it afterwards.',
                '<p>We treat interiors as continuous with the architecture. Where a piece does not exist, we design and prototype it with joiners we have worked with for years.</p>',
                ['Interior concept and layouts', 'Bespoke joinery design', 'Lighting design', 'Material and finish schedules', 'Furniture procurement'],

                'Intérieurs & mobilier',
                'Pièces, menuiseries, éclairage et mobilier — conçus avec le bâtiment plutôt qu’appliqués après coup.',
                '<p>Nous considérons les intérieurs comme le prolongement de l’architecture. Lorsqu’une pièce n’existe pas, nous la dessinons et la prototypons avec des menuisiers avec qui nous travaillons depuis des années.</p>',
                ['Concept et plans d’aménagement', 'Menuiseries sur mesure', 'Conception de l’éclairage', 'Tableaux de matériaux et finitions', 'Approvisionnement du mobilier'],
            ],
        ];

        foreach ($rows as $i => [$number, $title, $summary, $description, $deliverables, $titleFr, $summaryFr, $descriptionFr, $deliverablesFr]) {
            $slug = Str::slug($title);

            Service::updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $title,
                    'number' => $number,
                    'summary' => $summary,
                    'description' => $description,
                    'deliverables' => $deliverables,
                    'image' => "services/{$slug}.jpg",
                    'is_published' => true,
                    'sort_order' => $i,
                    'translations' => ['fr' => [
                        'title' => $titleFr,
                        'summary' => $summaryFr,
                        'description' => $descriptionFr,
                        'deliverables' => $deliverablesFr,
                    ]],
                ],
            );
        }
    }

    /** @param array<string, Category> $categories @return array<string, Project> */
    private function projects(array $categories): array
    {
        $rows = [
            [
                'title' => 'Maison Nkolbisson',
                'subtitle' => 'A hillside house built around its own rainfall',
                'category' => 'Residential',
                'client' => 'Private',
                'location' => 'Nkolbisson',
                'city' => 'Yaoundé', 'country' => 'Cameroon',
                'year' => 2024, 'area' => 340, 'typology' => 'Private residence',
                'featured' => true,
                'excerpt' => 'A family house on a steep Yaoundé slope, organised around a single roof that collects the whole of the wet season and releases it slowly into the garden.',
                'description' => '<p>The site fell nine metres across its width and flooded at the bottom every May. Rather than terracing it flat, we let the house step with the ground and turned the roof into the project’s main instrument.</p><p>A single butterfly roof gathers water to a central spine, drops it into a planted cistern, and shades the whole southern elevation on the way. The rooms below stay dry, dark and cool.</p>',
                'brief' => '<p>A family of five wanted a permanent home on land they had held for a decade but had never been able to build on because of the water.</p>',
                'approach' => '<p>Make the constraint the subject. The roof is the house.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Yannick Kamga'],
                    ['role' => 'Structural Engineer', 'name' => 'Bureau d’Études Sanaga'],
                    ['role' => 'Contractor', 'name' => 'Entreprise Mvog-Betsi'],
                ],
                'facts' => [['label' => 'Rainwater captured', 'value' => '92% of annual fall']],
                'fr' => [
                    'subtitle' => 'Une maison à flanc de colline bâtie autour de sa propre pluie',
                    'typology' => 'Résidence privée',
                    'excerpt' => 'Une maison familiale sur une pente raide de Yaoundé, organisée autour d’une toiture unique qui recueille toute la saison des pluies et la restitue lentement au jardin.',
                    'description' => '<p>Le terrain accusait neuf mètres de dénivelé dans sa largeur et se retrouvait inondé en contrebas chaque mois de mai. Plutôt que de le terrasser à plat, nous avons laissé la maison épouser le sol et fait de la toiture l’instrument principal du projet.</p><p>Une toiture papillon unique rassemble l’eau vers une noue centrale, la déverse dans une citerne plantée, et ombrage au passage toute la façade sud. Les pièces en dessous restent sèches, sombres et fraîches.</p>',
                    'brief' => '<p>Une famille de cinq personnes souhaitait une maison permanente sur un terrain détenu depuis dix ans, mais jamais constructible à cause de l’eau.</p>',
                    'approach' => '<p>Faire de la contrainte le sujet. La toiture est la maison.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Yannick Kamga'],
                        ['role' => 'Ingénieur structure', 'name' => 'Bureau d’Études Sanaga'],
                        ['role' => 'Entreprise générale', 'name' => 'Entreprise Mvog-Betsi'],
                    ],
                    'facts' => [['label' => 'Eau de pluie captée', 'value' => '92 % des précipitations annuelles']],
                ],
            ],
            [
                'title' => 'Halle de Mokolo',
                'subtitle' => 'A market hall becomes a contemporary art hall',
                'category' => 'Cultural',
                'client' => 'Communauté Urbaine de Yaoundé',
                'location' => 'Mokolo',
                'city' => 'Yaoundé', 'country' => 'Cameroon',
                'year' => 2023, 'area' => 2400, 'typology' => 'Public gallery',
                'featured' => true,
                'excerpt' => 'A 1960s steel market hall stripped back to its structure and given a new insulated envelope set one metre inside the original columns.',
                'description' => '<p>The hall had been infilled repeatedly over six decades. We removed every later addition, revealing the full span of the original frame, then inserted a free-standing climate box inside it.</p><p>The gap between old and new became the circulation — a one-metre ambulatory, naturally ventilated, that lets visitors read the original structure from both sides without conditioning it.</p>',
                'brief' => '<p>The city needed 1,800m² of climate-controlled gallery space without touching a protected structure, on a budget that could not run air conditioning across the whole footprint.</p>',
                'approach' => '<p>Treat the historic hall as a parasol rather than an envelope, and the conservation and performance requirements stop competing with each other.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Iwan Baan'],
                    ['role' => 'Heritage Consultant', 'name' => 'Atelier Patrimoine Yaoundé'],
                    ['role' => 'Services Engineer', 'name' => 'Ingérop Afrique'],
                ],
                'facts' => [['label' => 'Visitors, first year', 'value' => '184,000']],
                'fr' => [
                    'subtitle' => 'Une halle de marché devient une halle d’art contemporain',
                    'typology' => 'Galerie publique',
                    'excerpt' => 'Une halle de marché en acier des années 1960, ramenée à sa structure et dotée d’une nouvelle enveloppe isolée, posée un mètre en retrait des poteaux d’origine.',
                    'description' => '<p>La halle avait été remplie d’ajouts successifs pendant six décennies. Nous avons déposé toutes les adjonctions ultérieures, révélant la portée entière de la charpente d’origine, puis inséré à l’intérieur une boîte climatique autoportante.</p><p>L’intervalle entre l’ancien et le neuf est devenu la circulation — un déambulatoire d’un mètre, ventilé naturellement, qui permet de lire la structure d’origine des deux côtés sans avoir à la climatiser.</p>',
                    'brief' => '<p>La ville avait besoin de 1 800 m² de galerie climatisée sans toucher à une structure protégée, avec un budget qui ne permettait pas de climatiser l’ensemble de l’emprise.</p>',
                    'approach' => '<p>Traiter la halle historique comme un parasol plutôt que comme une enveloppe : les exigences de conservation et de performance cessent alors de s’opposer.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Iwan Baan'],
                        ['role' => 'Conseil patrimoine', 'name' => 'Atelier Patrimoine Yaoundé'],
                        ['role' => 'Ingénieur fluides', 'name' => 'Ingérop Afrique'],
                    ],
                    'facts' => [['label' => 'Visiteurs, première année', 'value' => '184 000']],
                ],
            ],
            [
                'title' => 'Lodge de Kribi',
                'subtitle' => 'Nine courtyards, one water strategy',
                'category' => 'Hospitality',
                'client' => 'Océan Collection',
                'location' => 'Route de Grand Batanga',
                'city' => 'Kribi', 'country' => 'Cameroon',
                'year' => 2023, 'area' => 1850, 'typology' => 'Boutique lodge',
                'featured' => true,
                'excerpt' => 'Three coastal compounds knitted into a single lodge, organised around a cascade that moves greywater through nine courtyards before it reaches the garden.',
                'description' => '<p>The three plots sat at different levels behind the dune line and had never been connected. We used that level change as the organising device, letting water fall from the highest courtyard to the lowest through a sequence of planted basins.</p>',
                'brief' => '<p>Twenty-two keys, a restaurant and a spa, within a coastal setback that permits no building forward of the tree line.</p>',
                'approach' => '<p>Every intervention happens inward. From the beach, nothing has changed at all.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Rory Gardiner'],
                    ['role' => 'Landscape', 'name' => 'Atelier Fotso'],
                    ['role' => 'Joinery', 'name' => 'Menuiserie Bonapriso'],
                ],
                'facts' => [['label' => 'Water reuse', 'value' => '62% of greywater']],
                'fr' => [
                    'subtitle' => 'Neuf patios, une seule stratégie de l’eau',
                    'typology' => 'Lodge de charme',
                    'excerpt' => 'Trois concessions littorales réunies en un seul lodge, organisées autour d’une cascade qui conduit les eaux grises à travers neuf patios avant qu’elles n’atteignent le jardin.',
                    'description' => '<p>Les trois parcelles se trouvaient à des niveaux différents derrière le cordon dunaire et n’avaient jamais été reliées. Nous avons fait de ce dénivelé le principe d’organisation, en laissant l’eau descendre du patio le plus haut au plus bas par une suite de bassins plantés.</p>',
                    'brief' => '<p>Vingt-deux clés, un restaurant et un spa, dans un recul littoral qui n’autorise aucune construction en avant de la ligne d’arbres.</p>',
                    'approach' => '<p>Toute intervention se fait vers l’intérieur. Depuis la plage, rien n’a changé.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Rory Gardiner'],
                        ['role' => 'Paysage', 'name' => 'Atelier Fotso'],
                        ['role' => 'Menuiserie', 'name' => 'Menuiserie Bonapriso'],
                    ],
                    'facts' => [['label' => 'Réemploi de l’eau', 'value' => '62 % des eaux grises']],
                ],
            ],
            [
                'title' => 'Atelier Bonabéri',
                'subtitle' => 'A workshop for forty makers',
                'category' => 'Workplace',
                'client' => 'Fondation Wouri',
                'location' => 'Bonabéri',
                'city' => 'Douala', 'country' => 'Cameroon',
                'year' => 2022, 'area' => 1100, 'typology' => 'Studios & workshop',
                'featured' => true,
                'excerpt' => 'A former printworks converted into shared craft studios, with a sawtooth roof rebuilt to bring south light and cross-ventilation back into a deep plan.',
                'description' => '<p>The building had lost its rooflights in a 1980s refurbishment and had been unusable in the afternoon ever since. Reinstating them — and opening their backs as ventilation stacks — was the single move that made the plan workable again.</p>',
                'brief' => '<p>Affordable, robust studio space for joiners, ceramicists and textile makers, with shared heavy equipment.</p>',
                'approach' => '<p>We specified almost nothing that could not be repaired by the tenants themselves.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Maxime Delvaux'],
                    ['role' => 'Structural Engineer', 'name' => 'EVP Ingénierie'],
                ],
                'facts' => [['label' => 'Cooling load', 'value' => 'Zero mechanical']],
                'fr' => [
                    'subtitle' => 'Un atelier pour quarante artisans',
                    'typology' => 'Ateliers & fabrique',
                    'excerpt' => 'Une ancienne imprimerie transformée en ateliers d’artisanat partagés, dont la toiture en sheds a été reconstruite pour ramener la lumière du sud et la ventilation traversante dans un plan profond.',
                    'description' => '<p>Le bâtiment avait perdu ses lanterneaux lors d’une rénovation des années 1980 et était depuis inutilisable l’après-midi. Les rétablir — et ouvrir leur revers en cheminées de ventilation — a été le seul geste nécessaire pour rendre le plan de nouveau praticable.</p>',
                    'brief' => '<p>Des ateliers abordables et robustes pour menuisiers, céramistes et créateurs textiles, avec un parc de machines mutualisé.</p>',
                    'approach' => '<p>Nous n’avons presque rien prescrit que les occupants ne puissent réparer eux-mêmes.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Maxime Delvaux'],
                        ['role' => 'Ingénieur structure', 'name' => 'EVP Ingénierie'],
                    ],
                    'facts' => [['label' => 'Charge de rafraîchissement', 'value' => 'Aucune installation mécanique']],
                ],
            ],
            [
                'title' => 'Promenade du Wouri',
                'subtitle' => 'Returning a buried creek to the surface',
                'category' => 'Public Realm',
                'client' => 'Communauté Urbaine de Douala',
                'location' => 'Bali',
                'city' => 'Douala', 'country' => 'Cameroon',
                'year' => 2024, 'area' => 14000, 'typology' => 'Public landscape',
                'featured' => true,
                'excerpt' => 'A kilometre of culverted creek reopened as a linear park, absorbing a hundred-year storm without a single engineered basin.',
                'description' => '<p>The creek had been in a concrete culvert since 1974, and the district had flooded every wet season since. Reopening it created both a public space and the city’s largest piece of flood infrastructure.</p>',
                'brief' => '<p>Flood attenuation for the district, delivered as public amenity rather than as engineering.</p>',
                'approach' => '<p>The park is designed to flood. Its lowest terraces are expected to be underwater for several weeks a year, and are planted and detailed accordingly.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Studio Gardiner'],
                    ['role' => 'Landscape', 'name' => 'Atelier Fotso'],
                    ['role' => 'Hydrology', 'name' => 'SEPIA Conseils'],
                ],
                'facts' => [['label' => 'Storm capacity', 'value' => '1-in-100 year event']],
                'fr' => [
                    'subtitle' => 'Ramener un ruisseau enterré à la surface',
                    'typology' => 'Paysage public',
                    'excerpt' => 'Un kilomètre de ruisseau busé rouvert en parc linéaire, absorbant une pluie centennale sans le moindre bassin d’ouvrage.',
                    'description' => '<p>Le ruisseau était enfermé dans un dalot en béton depuis 1974, et le quartier était inondé à chaque saison des pluies depuis. Sa réouverture a créé à la fois un espace public et le plus grand ouvrage de gestion des crues de la ville.</p>',
                    'brief' => '<p>Écrêter les crues du quartier, livré comme un équipement public et non comme un ouvrage d’ingénierie.</p>',
                    'approach' => '<p>Le parc est conçu pour être inondé. Ses terrasses basses ont vocation à rester sous l’eau plusieurs semaines par an, et sont plantées et détaillées en conséquence.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Studio Gardiner'],
                        ['role' => 'Paysage', 'name' => 'Atelier Fotso'],
                        ['role' => 'Hydrologie', 'name' => 'SEPIA Conseils'],
                    ],
                    'facts' => [['label' => 'Capacité hydraulique', 'value' => 'Crue centennale']],
                ],
            ],
            [
                'title' => 'Appartement Bastos',
                'subtitle' => 'One wall removed, one added',
                'category' => 'Interiors',
                'client' => 'Private',
                'location' => 'Bastos',
                'city' => 'Yaoundé', 'country' => 'Cameroon',
                'year' => 2022, 'area' => 96, 'typology' => 'Apartment refurbishment',
                'featured' => false,
                'excerpt' => 'A 1970s diplomatic-quarter apartment reorganised around a single new sapelli wall that hides every service the flat needs.',
                'description' => '<p>All storage, plumbing and the kitchen are absorbed into one 11-metre piece of joinery, leaving the original rooms entirely clear and the cross-draught unobstructed.</p>',
                'brief' => '<p>Two people, working from home, in ninety-six square metres.</p>',
                'approach' => '<p>Concentrate the mess. Let the rooms be rooms.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Salem Mostefaoui'],
                    ['role' => 'Joinery', 'name' => 'Atelier Ekoumdoum'],
                ],
                'facts' => [],
                'fr' => [
                    'subtitle' => 'Un mur enlevé, un mur ajouté',
                    'typology' => 'Rénovation d’appartement',
                    'excerpt' => 'Un appartement des années 1970 du quartier diplomatique, réorganisé autour d’un seul mur neuf en sapelli qui dissimule tous les services dont le logement a besoin.',
                    'description' => '<p>Rangements, plomberie et cuisine sont absorbés dans une menuiserie unique de onze mètres, laissant les pièces d’origine entièrement dégagées et la ventilation traversante libre.</p>',
                    'brief' => '<p>Deux personnes, en télétravail, dans quatre-vingt-seize mètres carrés.</p>',
                    'approach' => '<p>Concentrer le désordre. Laisser les pièces être des pièces.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Salem Mostefaoui'],
                        ['role' => 'Menuiserie', 'name' => 'Atelier Ekoumdoum'],
                    ],
                    'facts' => [],
                ],
            ],
            [
                'title' => 'Villa Ébène',
                'subtitle' => 'A house that breathes without machinery',
                'category' => 'Residential',
                'client' => 'Private',
                'location' => 'Bota',
                'city' => 'Limbe', 'country' => 'Cameroon',
                'year' => 2021, 'area' => 240, 'typology' => 'Private residence',
                'featured' => false,
                'excerpt' => 'A courtyard house on the Atlantic coast below Mount Cameroon, cooled entirely by cross-ventilation and a high thermal-mass core.',
                'description' => '<p>No mechanical cooling was installed. The house holds within two degrees of comfort through the year, in one of the wettest places on earth.</p>',
                'brief' => '<p>A low-energy family house that could be closed up for months without deteriorating in the humidity.</p>',
                'approach' => '<p>Mass, shade, and a very careful section.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Francisco Nogueira'],
                    ['role' => 'Contractor', 'name' => 'Construções Bota'],
                ],
                'facts' => [['label' => 'Cooling load', 'value' => 'Zero mechanical']],
                'fr' => [
                    'subtitle' => 'Une maison qui respire sans machine',
                    'typology' => 'Résidence privée',
                    'excerpt' => 'Une maison à patio sur la côte atlantique, au pied du mont Cameroun, rafraîchie uniquement par la ventilation traversante et un noyau de forte inertie.',
                    'description' => '<p>Aucun rafraîchissement mécanique n’a été installé. La maison se maintient à deux degrés près dans la plage de confort toute l’année, dans l’un des endroits les plus pluvieux du monde.</p>',
                    'brief' => '<p>Une maison familiale sobre en énergie, pouvant rester fermée des mois sans se dégrader sous l’humidité.</p>',
                    'approach' => '<p>De la masse, de l’ombre, et une coupe très soignée.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Francisco Nogueira'],
                        ['role' => 'Entreprise générale', 'name' => 'Construções Bota'],
                    ],
                    'facts' => [['label' => 'Charge de rafraîchissement', 'value' => 'Aucune installation mécanique']],
                ],
            ],
            [
                'title' => 'Bibliothèque de Dschang',
                'subtitle' => 'A timber library at the edge of a forest',
                'category' => 'Cultural',
                'client' => 'Commune de Dschang',
                'location' => 'Route de Foto',
                'city' => 'Dschang', 'country' => 'Cameroon',
                'year' => 2025, 'area' => 980, 'typology' => 'Public library',
                'featured' => false,
                'excerpt' => 'A library built entirely from timber felled and milled within forty kilometres of the site, in the cool highlands of the West.',
                'description' => '<p>The structure, cladding, joinery and shelving all come from the same certified concession, tracked lot by lot from the forest to the shelf.</p>',
                'brief' => '<p>A library, a community room and a small café for a university town of eighty thousand.</p>',
                'approach' => '<p>One material, used honestly, from structure down to the door handles.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Iwan Baan'],
                    ['role' => 'Timber Engineer', 'name' => 'Bureau Bois Ouest'],
                ],
                'facts' => [['label' => 'Embodied carbon', 'value' => 'Net negative at completion']],
                'fr' => [
                    'subtitle' => 'Une bibliothèque en bois à la lisière de la forêt',
                    'typology' => 'Bibliothèque publique',
                    'excerpt' => 'Une bibliothèque construite entièrement en bois abattu et scié à moins de quarante kilomètres du site, dans la fraîcheur des Hautes Terres de l’Ouest.',
                    'description' => '<p>La structure, le bardage, les menuiseries et les rayonnages proviennent tous de la même concession certifiée, tracés lot par lot de la forêt jusqu’à l’étagère.</p>',
                    'brief' => '<p>Une bibliothèque, une salle communale et un petit café pour une ville universitaire de quatre-vingt mille habitants.</p>',
                    'approach' => '<p>Un seul matériau, employé honnêtement, de la structure jusqu’aux poignées de porte.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Iwan Baan'],
                        ['role' => 'Ingénieur bois', 'name' => 'Bureau Bois Ouest'],
                    ],
                    'facts' => [['label' => 'Carbone incorporé', 'value' => 'Bilan négatif à la livraison']],
                ],
            ],
            [
                'title' => 'Pavillon du Lac',
                'subtitle' => 'A bathing pavilion on a working reservoir',
                'category' => 'Public Realm',
                'client' => 'Ville de Yaoundé',
                'location' => 'Lac Municipal',
                'city' => 'Yaoundé', 'country' => 'Cameroon',
                'year' => 2020, 'area' => 180, 'typology' => 'Public pavilion',
                'featured' => false,
                'excerpt' => 'Changing rooms, a jetty and a small café on a reservoir whose level moves four metres between the dry and wet seasons.',
                'description' => '<p>The pavilion floats. As the reservoir drops through the dry season, the building descends with it and the approach ramp lengthens.</p>',
                'brief' => '<p>Public bathing facilities on a water body that cannot be built into.</p>',
                'approach' => '<p>If the water will not hold still, the building should not either.</p>',
                'credits' => [
                    ['role' => 'Photography', 'name' => 'Maxime Delvaux'],
                    ['role' => 'Marine Engineer', 'name' => 'Hydro Structures'],
                ],
                'facts' => [],
                'fr' => [
                    'subtitle' => 'Un pavillon de baignade sur un lac de retenue en service',
                    'typology' => 'Pavillon public',
                    'excerpt' => 'Vestiaires, ponton et petit café sur une retenue dont le niveau varie de quatre mètres entre la saison sèche et la saison des pluies.',
                    'description' => '<p>Le pavillon flotte. À mesure que la retenue baisse pendant la saison sèche, le bâtiment descend avec elle et la rampe d’accès s’allonge.</p>',
                    'brief' => '<p>Des installations de baignade publiques sur un plan d’eau où l’on ne peut pas bâtir.</p>',
                    'approach' => '<p>Si l’eau ne tient pas en place, le bâtiment ne doit pas non plus.</p>',
                    'credits' => [
                        ['role' => 'Photographie', 'name' => 'Maxime Delvaux'],
                        ['role' => 'Ingénieur maritime', 'name' => 'Hydro Structures'],
                    ],
                    'facts' => [],
                ],
            ],
        ];

        $projects = [];

        foreach ($rows as $i => $row) {
            $slug = Str::slug($row['title']);

            $project = Project::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $categories[$row['category']]->id,
                    // The title is the building's name — already French, and the
                    // same in both languages either way.
                    'title' => $row['title'],
                    'subtitle' => $row['subtitle'],
                    'client' => $row['client'],
                    'location' => $row['location'],
                    'city' => $row['city'],
                    'country' => $row['country'],
                    'year' => $row['year'],
                    'status' => 'completed',
                    'area_sqm' => $row['area'],
                    'typology' => $row['typology'],
                    'excerpt' => $row['excerpt'],
                    'description' => $row['description'],
                    'brief' => $row['brief'],
                    'approach' => $row['approach'],
                    'credits' => $row['credits'],
                    'facts' => $row['facts'],
                    'cover_image' => "projects/covers/{$slug}.jpg",
                    'hero_image' => "projects/heroes/{$slug}.jpg",
                    'is_featured' => $row['featured'],
                    'is_published' => true,
                    'published_at' => now()->subMonths(count($rows) - $i),
                    'sort_order' => $i,
                    'translations' => ['fr' => $row['fr']],
                ],
            );

            $this->gallery($project);

            $projects[$row['title']] = $project;
        }

        return $projects;
    }

    /**
     * Builds each project's gallery sequence. Layout drives how wide the plate
     * sits in the editorial grid, so the page has rhythm rather than a
     * uniform run of images.
     */
    private function gallery(Project $project): void
    {
        $project->images()->delete();

        $plates = [
            ['full', 'Approach from the road', 'Arrivée depuis la route'],
            ['half', 'Detail at the threshold', 'Détail au seuil'],
            ['half', 'Material study', 'Étude de matière'],
            ['tall', 'The stair', 'L’escalier'],
            ['third', 'Looking back toward the entrance', 'Vue en retour vers l’entrée'],
            ['full', 'Late afternoon, principal space', 'Fin d’après-midi, espace principal'],
        ];

        foreach ($plates as $i => [$layout, $caption, $captionFr]) {
            ProjectImage::create([
                'project_id' => $project->id,
                'path' => "projects/gallery/{$project->slug}-".($i + 1).'.jpg',
                'caption' => $caption,
                'alt' => "{$project->title} — {$caption}",
                'layout' => $layout,
                'sort_order' => $i,
                'translations' => ['fr' => [
                    'caption' => $captionFr,
                    'alt' => "{$project->title} — {$captionFr}",
                ]],
            ]);
        }
    }

    /** @param array<string, Project> $projects */
    private function awards(array $projects): void
    {
        // Prize and institution names are largely proper nouns and stay put;
        // the descriptive half of a title and the result do not.
        $rows = [
            [
                'Africa Architecture Awards — Public Building', 'Graphisoft & partners', 2025, 'Shortlisted', 'Bibliothèque de Dschang',
                'Africa Architecture Awards — Bâtiment public', 'Graphisoft et partenaires', 'Présélectionné',
            ],
            [
                'Aga Khan Award for Architecture', 'Aga Khan Trust for Culture', 2024, 'Shortlisted', 'Halle de Mokolo',
                'Prix Aga Khan d’architecture', 'Aga Khan Trust for Culture', 'Présélectionné',
            ],
            [
                'RIBA International Award', 'Royal Institute of British Architects', 2024, 'Winner', 'Halle de Mokolo',
                'RIBA International Award', 'Royal Institute of British Architects', 'Lauréat',
            ],
            [
                'Dezeen Award — Rural House', 'Dezeen', 2024, 'Winner', 'Maison Nkolbisson',
                'Dezeen Award — Maison rurale', 'Dezeen', 'Lauréat',
            ],
            [
                'Prix d’Architecture d’Afrique Centrale', 'Ordre des Architectes du Cameroun', 2024, 'Winner', 'Promenade du Wouri',
                'Prix d’Architecture d’Afrique Centrale', 'Ordre des Architectes du Cameroun', 'Lauréat',
            ],
            [
                'AHEAD Africa — Lodge Conversion', 'AHEAD', 2023, 'Winner', 'Lodge de Kribi',
                'AHEAD Africa — Reconversion de lodge', 'AHEAD', 'Lauréat',
            ],
            [
                'Archmarathon Awards — Adaptive Reuse', 'Archmarathon', 2023, 'Finalist', 'Atelier Bonabéri',
                'Archmarathon Awards — Réhabilitation', 'Archmarathon', 'Finaliste',
            ],
            [
                'Gulf of Guinea Architecture Prize', 'GGAP', 2022, 'Shortlisted', 'Villa Ébène',
                'Prix d’architecture du golfe de Guinée', 'GGAP', 'Présélectionné',
            ],
        ];

        foreach ($rows as $i => [$title, $org, $year, $result, $projectTitle, $titleFr, $orgFr, $resultFr]) {
            Award::updateOrCreate(
                ['title' => $title, 'year' => $year],
                [
                    'organisation' => $org,
                    'result' => $result,
                    'project_id' => $projects[$projectTitle]->id ?? null,
                    'is_published' => true,
                    'sort_order' => $i,
                    'translations' => ['fr' => [
                        'title' => $titleFr,
                        'organisation' => $orgFr,
                        'result' => $resultFr,
                    ]],
                ],
            );
        }
    }

    /** @param array<string, Project> $projects */
    private function testimonials(array $projects): void
    {
        $rows = [
            [
                'They spent two days on the site in the rain before they drew anything, and it shows. The building knows exactly where it is.',
                'Marianne Etoundi', 'Director of Culture', 'Communauté Urbaine de Yaoundé', 'Halle de Mokolo',
                'Ils ont passé deux jours sur le site sous la pluie avant de dessiner quoi que ce soit, et cela se voit. Le bâtiment sait exactement où il se trouve.',
                'Directrice de la culture', 'Communauté Urbaine de Yaoundé',
            ],
            [
                'We expected an architect. We got someone who argued with us, honestly and early, and was right most of the time.',
                'Julien & Claire Ferrand', 'Homeowners', null, 'Maison Nkolbisson',
                'Nous attendions un architecte. Nous avons trouvé quelqu’un qui nous a contredits, honnêtement et tôt, et qui avait raison la plupart du temps.',
                'Propriétaires', null,
            ],
            [
                'The water strategy alone has changed how we brief every project in the group.',
                'Yasmine Alaoui', 'Managing Director', 'Océan Collection', 'Lodge de Kribi',
                'La seule stratégie de l’eau a changé la façon dont nous rédigeons le programme de chaque projet du groupe.',
                'Directrice générale', 'Océan Collection',
            ],
            [
                'A park that floods on purpose was a hard sell to the council. Three wet seasons in, nobody questions it.',
                'Pascal Njikam', 'Head of Public Space', 'Communauté Urbaine de Douala', 'Promenade du Wouri',
                'Un parc inondable à dessein a été difficile à faire accepter par le conseil. Trois saisons des pluies plus tard, plus personne ne le remet en question.',
                'Responsable de l’espace public', 'Communauté Urbaine de Douala',
            ],
        ];

        foreach ($rows as $i => [$quote, $author, $role, $company, $projectTitle, $quoteFr, $roleFr, $companyFr]) {
            Testimonial::updateOrCreate(
                ['author' => $author],
                [
                    'quote' => $quote,
                    'author_role' => $role,
                    'author_company' => $company,
                    'project_id' => $projects[$projectTitle]->id ?? null,
                    'is_published' => true,
                    'sort_order' => $i,
                    // The speaker's name stays; what they said is translated.
                    'translations' => ['fr' => array_filter([
                        'quote' => $quoteFr,
                        'author_role' => $roleFr,
                        'author_company' => $companyFr,
                    ], fn ($value) => $value !== null)],
                ],
            );
        }
    }

    /** @param array<int, TeamMember> $team */
    private function journal(array $team): void
    {
        $rows = [
            [
                'The section is where buildings are won or lost',
                'Essay',
                'Plans get the attention, but almost every decision that matters — light, height, shade, the feeling of a room at two in the afternoon — is settled in section.',
                "<p>Ask most people to describe a building and they will describe a plan. Rooms, adjacencies, how you move from one place to another. It is the drawing that survives into conversation because it is the one non-architects can read.</p><p>But the qualities people actually remember about a space — that it felt generous, that the light arrived from somewhere unexpected, that it was mercifully cool — are almost never plan decisions. They are section decisions.</p><h2>Why the section resists us</h2><p>The section is harder to draw and harder to sell. It cannot be handed to a client in a meeting and understood in ten seconds. It requires the architect to commit to a height, a datum, an overhang depth that the plan lets you defer.</p><p>That deferral is the problem. A plan can be revised late. A section, once built, is the building — and in this climate an overhang that is three hundred millimetres too short is a room nobody uses after midday.</p><h2>A working rule</h2><p>In our studio, nothing goes into a 3D model until we have a section at 1:50 that we would be willing to build. It slows the first three weeks of every project and saves the last three months.</p>",
                8, 0,

                'C’est en coupe que les bâtiments se gagnent ou se perdent',
                'Essai',
                'Le plan attire l’attention, mais presque toutes les décisions qui comptent — la lumière, la hauteur, l’ombre, la sensation d’une pièce à quatorze heures — se règlent en coupe.',
                "<p>Demandez à quelqu’un de décrire un bâtiment et il décrira un plan. Des pièces, des adjacences, la façon dont on passe d’un endroit à un autre. C’est le dessin qui survit à la conversation, parce que c’est le seul que les non-architectes savent lire.</p><p>Mais les qualités dont on se souvient réellement d’un espace — qu’il paraissait généreux, que la lumière arrivait d’un endroit inattendu, qu’il était miséricordieusement frais — ne relèvent presque jamais du plan. Ce sont des décisions de coupe.</p><h2>Pourquoi la coupe nous résiste</h2><p>La coupe est plus difficile à dessiner et plus difficile à défendre. On ne peut pas la tendre à un maître d’ouvrage en réunion et la faire comprendre en dix secondes. Elle exige de l’architecte qu’il s’engage sur une hauteur, un niveau, une profondeur de débord que le plan permet de repousser.</p><p>C’est ce report qui pose problème. Un plan peut être révisé tard. Une coupe, une fois bâtie, est le bâtiment — et sous ce climat, un débord trop court de trente centimètres, c’est une pièce que plus personne n’utilise après midi.</p><h2>Une règle de travail</h2><p>Dans notre atelier, rien n’entre dans un modèle 3D tant que nous n’avons pas une coupe au 1:50 que nous accepterions de construire. Cela ralentit les trois premières semaines de chaque projet et fait gagner les trois derniers mois.</p>",
                ['Démarche de projet', 'Climat'],
            ],
            [
                'Bibliothèque de Dschang shortlisted for the Africa Architecture Awards',
                'Award',
                'Our timber library in the Western Highlands has been named among the shortlisted works for the 2025 Africa Architecture Awards.',
                "<p>We are grateful and slightly stunned. The Bibliothèque de Dschang was a small commission for a town of eighty thousand people, with a budget that never allowed for a gesture.</p><p>What it did allow for was consistency: every stick of timber in the building came from within forty kilometres, tracked by lot from the concession to the shelf.</p><p>Congratulations to the commune, to Bureau Bois Ouest, and to the sawmill at Foto who took our tracking requirements far more seriously than they had to.</p>",
                3, 1,

                'La Bibliothèque de Dschang présélectionnée aux Africa Architecture Awards',
                'Distinction',
                'Notre bibliothèque en bois des Hautes Terres de l’Ouest figure parmi les œuvres présélectionnées pour les Africa Architecture Awards 2025.',
                "<p>Nous sommes reconnaissants et un peu sidérés. La Bibliothèque de Dschang était une petite commande pour une ville de quatre-vingt mille habitants, avec un budget qui n’a jamais permis le moindre geste.</p><p>Ce qu’il a permis, en revanche, c’est la cohérence : chaque pièce de bois du bâtiment provient d’un rayon de quarante kilomètres, tracée par lot de la concession jusqu’à l’étagère.</p><p>Félicitations à la commune, au Bureau Bois Ouest, et à la scierie de Foto qui a pris nos exigences de traçabilité bien plus au sérieux qu’elle n’y était tenue.</p>",
                ['Distinction', 'Bois'],
            ],
            [
                'On buildings that are allowed to get wet',
                'Essay',
                'We spend enormous effort keeping water away from architecture. In a country with two rainy seasons, the better answer is often to design for its arrival.',
                "<p>The Promenade du Wouri floods. Not accidentally — by design, for several weeks most years, across its lower terraces.</p><p>Getting that past a client required unlearning a century of instinct. Flood infrastructure is normally hidden: a concrete basin behind a fence, doing invisible work.</p><h2>The cost of hiding</h2><p>Hidden infrastructure has to be sized for the worst case and used for nothing else. Land that floods a few weeks a year is otherwise dead land — and in Douala there is no dead land to spare.</p><p>Design the terraces to be underwater occasionally and that same ground is a park for the rest of the year.</p><blockquote>The building does not resist the water. It has an arrangement with it.</blockquote><p>Three wet seasons in, the planting has settled, the surfaces have stained in a way we like, and nobody in Bali finds it strange.</p>",
                6, 2,

                'Des bâtiments autorisés à être mouillés',
                'Essai',
                'Nous déployons des efforts considérables pour éloigner l’eau de l’architecture. Dans un pays à deux saisons des pluies, la meilleure réponse est souvent de concevoir pour son arrivée.',
                "<p>La Promenade du Wouri est inondée. Pas par accident — à dessein, plusieurs semaines la plupart des années, sur ses terrasses basses.</p><p>Le faire accepter au maître d’ouvrage a exigé de désapprendre un siècle d’instinct. Un ouvrage de gestion des crues est normalement caché : un bassin en béton derrière une clôture, occupé à un travail invisible.</p><h2>Ce que coûte le fait de cacher</h2><p>Un ouvrage caché doit être dimensionné pour le pire des cas et ne sert à rien d’autre. Un terrain inondé quelques semaines par an est sinon un terrain mort — et à Douala, il n’y a pas de terrain mort à perdre.</p><p>Concevez les terrasses pour être occasionnellement sous l’eau, et ce même sol devient un parc le reste de l’année.</p><blockquote>Le bâtiment ne résiste pas à l’eau. Il s’est arrangé avec elle.</blockquote><p>Trois saisons des pluies plus tard, les plantations ont pris, les surfaces se sont patinées d’une façon qui nous plaît, et personne à Bali ne trouve cela étrange.</p>",
                ['Démarche de projet', 'Climat'],
            ],
            [
                'Notes from a year of building in timber',
                'Studio',
                'What we learned delivering two timber projects back to back in the Western Highlands — including the things that went wrong.',
                "<p>Timber rewards early decisions and punishes late ones more severely than any material we have worked with.</p><h2>What worked</h2><p>Fabrication tolerances of two millimetres meant that the joinery could be designed against the structure rather than scribed to it on site.</p><h2>What did not</h2><p>We badly underestimated moisture management during construction on the first project. A wet September cost us six weeks and a great deal of anxiety. On the second, the frame went up under a temporary roof and the problem disappeared.</p><p>It is not a cheap solution. It is cheaper than the alternative.</p>",
                7, 3,

                'Notes après une année de construction en bois',
                'Atelier',
                'Ce que nous avons appris en livrant coup sur coup deux projets en bois dans les Hautes Terres de l’Ouest — y compris ce qui s’est mal passé.',
                "<p>Le bois récompense les décisions précoces et sanctionne les décisions tardives plus sévèrement qu’aucun matériau avec lequel nous ayons travaillé.</p><h2>Ce qui a marché</h2><p>Des tolérances de fabrication de deux millimètres ont permis de dessiner les menuiseries contre la structure plutôt que de les ajuster au chantier.</p><h2>Ce qui n’a pas marché</h2><p>Nous avons largement sous-estimé la gestion de l’humidité pendant le chantier du premier projet. Un mois de septembre pluvieux nous a coûté six semaines et beaucoup d’angoisse. Sur le second, l’ossature a été montée sous une couverture provisoire et le problème a disparu.</p><p>Ce n’est pas une solution bon marché. C’est moins cher que l’alternative.</p>",
                ['Atelier', 'Chantier'],
            ],
            [
                'Architect Magiques in Domus: the quiet practice',
                'Press',
                'Domus visited the studio in Yaoundé for a long conversation about scale, refusal, and staying small on purpose.',
                "<p>Domus spent an afternoon with us in the Bastos studio, mostly asking why we have not grown.</p><p>The honest answer is that every attempt to add a layer of management between a partner and a site has made the work worse. We have tried it twice.</p><p>The full interview appears in Domus 1094.</p>",
                4, 4,

                'Architect Magiques dans Domus : l’atelier discret',
                'Presse',
                'Domus est venu à l’atelier de Yaoundé pour une longue conversation sur l’échelle, le refus, et le choix de rester petit.',
                "<p>Domus a passé un après-midi avec nous dans l’atelier de Bastos, en demandant surtout pourquoi nous n’avons pas grandi.</p><p>La réponse honnête est que chaque tentative d’ajouter une strate d’encadrement entre un associé et un chantier a dégradé le travail. Nous avons essayé deux fois.</p><p>L’entretien complet paraît dans Domus 1094.</p>",
                ['Atelier'],
            ],
        ];

        foreach ($rows as $i => [$title, $category, $excerpt, $body, $minutes, $authorIndex, $titleFr, $categoryFr, $excerptFr, $bodyFr, $tagsFr]) {
            $slug = Str::slug($title);

            JournalPost::updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $title,
                    'category' => $category,
                    'excerpt' => $excerpt,
                    'body' => $body,
                    'cover_image' => "journal/{$slug}.jpg",
                    'read_minutes' => $minutes,
                    'team_member_id' => $team[$authorIndex]->id ?? null,
                    'tags' => match ($category) {
                        'Essay' => ['Design thinking', 'Climate'],
                        'Award' => ['Recognition', 'Timber'],
                        'Press' => ['Studio'],
                        default => ['Studio', 'Construction'],
                    },
                    'is_featured' => $i === 0,
                    'is_published' => true,
                    'published_at' => now()->subWeeks(($i + 1) * 3),
                    'translations' => ['fr' => [
                        'title' => $titleFr,
                        'category' => $categoryFr,
                        'excerpt' => $excerptFr,
                        'body' => $bodyFr,
                        'tags' => $tagsFr,
                    ]],
                ],
            );
        }
    }
}
