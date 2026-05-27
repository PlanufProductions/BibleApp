# CODEX_STAGE_2_MASTER_HANDOFF
Single-file version of the Stage 2 implementation pack.


---

# FILE: README.md

# Planuf Productions Budget Planner — Stage 2 Implementation Pack

Generated: 2026-05-25

This pack replaces the older live/canvas validation matrix as the Codex source of truth.

## Files

- `PLANUF_PRODUCT_SPEC.md`
- `ROUND_ONE_INTAKE_SPEC.md`
- `LOCKED_VALIDATION_MATRIX.md`
- `ADAPTIVE_RULES_SPEC.md`
- `SAFETY_REVIEW_SPEC.md`
- `EQUIPMENT_RECONCILIATION_SPEC.md`
- `SCENARIO_TESTS_SPEC.md`
- `AUDIT_REPORT.md`
- `CODEX_STAGE_2_PROMPT.md`
- `CODEX_STAGE_2_MASTER_HANDOFF.md`
- `source_data/*.json`

## Use with Codex

Give Codex either the whole ZIP plus `CODEX_STAGE_2_PROMPT.md`, or paste `CODEX_STAGE_2_MASTER_HANDOFF.md`.

Codex may choose the TypeScript architecture, but it must not simplify, merge, rename, remove, or reinterpret the supplied business rules.



---

# FILE: PLANUF_PRODUCT_SPEC.md

# Planuf Productions Budget Planner — Product Specification

## Product Name
Planuf Productions Budget Planner

## Company
Planuf Productions, spelled **P-L-A-N-U-F**. Do not mention Roll Britannia anywhere in this app.

## Purpose
Build a professional production-budgeting PWA for Planuf Productions that guides creators through the real cost of taking a production from idea to finished published content.

## Core Workflow
1. Create production.
2. Complete mandatory Round 1 intake.
3. Generate adaptive Round 2 sections from Round 1 answers.
4. Complete adaptive Round 2 sections.
5. Generate initial budget.
6. Show skipped/unasked safety review.
7. Resolve safety review items.
8. Generate production summary.
9. Generate detailed budget.
10. Allow admin rate/equipment reconciliation.
11. Lock/approve budget when ready.
12. Export production pitch/budget summary.

## Fixed Planuf Distribution Model
- YouTube = free public content.
- Patreon = paid/exclusive content behind a paywall.
- TikTok / Instagram / YouTube Shorts = marketing clips cut from larger episodes.

## Production Format vs Release Channel
Production format describes what is being made. Release channel describes where it goes.

Do not treat YouTube, Patreon, full series, short series, mini-series, or paid content as production formats.

## Production Scale
Do not ask “Is this a full series?” as a primary production-type question.

Derive scale from number of episodes/installments:
- 1 = single production / standalone / pilot-style item.
- 2–4 = short run.
- 5+ = larger series-style production.

## Visual Rules
No SVG, no inline SVG, no `data:image/svg+xml`, no icon fonts, no icon libraries, no emoji UI icons, no visible default browser controls, no plain CSS UI as final design. Every visible UI-related element must use proper raster assets.

## Budget Categories
- Development & Pre-Production
- Cast & Contributors
- Production Crew
- Equipment
- Locations & Studios
- Art, Props & Set Dressing
- Costume, Wardrobe, Hair & Makeup
- Stunts, Safety & SFX
- Travel, Accommodation & Catering
- Production-Specific Legal & Permissions
- Media Management
- Editing
- Picture Finishing
- Graphics & VFX
- Sound Post
- Music & Voiceover
- Captions, Accessibility & QC
- Deliverables
- Marketing Outputs
- Insurance & Risk
- Contingency



---

# FILE: ROUND_ONE_INTAKE_SPEC.md

# Locked Round 1 Mandatory Intake

Round 1 is fixed and mandatory. It is not adaptive.


## R1-S1 — Production Identity

Purpose: Establish what the production is. This section is fixed and mandatory.

Continue button: **Continue to Format, Release & Marketing**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| productionTitle | Production Title | text | True |  |
| productionFormat | Production Format | dropdown | True | Studio video episode, Sketch/comedy video, Documentary/interview, Live event recording, Promotional video, Trailer/teaser, Social campaign, Audio-first production with video assets, Other / unsure |
| productionSummary | Production Summary | textarea | True |  |
| episodeCount | Number of Episodes / Installments | number | True |  |
| runtimeMinutes | Estimated Runtime per Episode / Item | number | True |  |


## R1-S2 — Format, Release & Marketing Plan

Purpose: Establish where the content will go, what outputs are expected, and whether social clips support YouTube growth or Patreon conversion.

Continue button: **Continue to Creative Requirements**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| mainReleaseChannel | Main Release Channel | dropdown | True | YouTube — free public release, Patreon — paid/exclusive release, Both YouTube and Patreon, Social-only release, Other / unsure |
| secondaryReleaseChannels | Secondary Release Channels | multi-select | True | TikTok, Instagram Reels, YouTube Shorts, Website, Email/newsletter, Live event screen, Internal/company use, Other |
| marketingClipStrategy | Marketing Clip Strategy | dropdown | True | Growth strategy — use clips from free YouTube content to drive viewers/subscribers, Monetisation strategy — use teaser clips from paid Patreon content to convert people to Patreon, Mixed strategy — use both free and paid-content clips, No social clip strategy required, Unsure / decide later |
| requiredOutputVersions | Required Output Versions | multi-select | True | Full master, YouTube version, Patreon version, Trailer, Teaser, Social clips, Thumbnail, Caption file, Audio-only version, Archive copy |
| targetDeliveryDate | Target Delivery Date | date-or-unsure | True |  |


## R1-S3 — Creative Requirements

Purpose: Identify planning, writing, creative assets, rights and editorial needs.

Continue button: **Continue to Filming Requirements**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| needsScriptOrOutline | Does this production require a script, outline, or structured format? | yes-no-unsure | True |  |
| hasOnCameraPeople | Does this involve characters, presenters, guests, actors, or contributors? | yes-no-unsure | True |  |
| needsOriginalVisualAssets | Does this require original graphics, artwork, title cards, maps, overlays, or visual assets? | yes-no-unsure | True |  |
| needsMusicVoiceoverSound | Does this require music, voiceover, narration, or sound design? | yes-no-unsure | True |  |
| needsResearchRightsFactCheck | Does this require research, archive material, rights clearance, or factual checking? | yes-no-unsure | True |  |


## R1-S4 — Filming Requirements

Purpose: Identify production complexity.

Continue button: **Continue to People & Responsibilities**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| involvesFilming | Will this production involve filming? | yes-no-unsure | True |  |
| filmingDays | Estimated Filming Days | number-or-unsure | involvesFilming in [yes, unsure] |  |
| cameraSetup | Camera Setup | dropdown | involvesFilming in [yes, unsure] | No camera / audio-only, Single camera, Two cameras, Three or more cameras, Live-switched multicam, Unsure |
| audioSetup | Audio Setup | dropdown | involvesFilming in [yes, unsure] | Camera audio only, Single microphone, Multiple microphones, Radio/lavalier microphones, Boom microphone, Live mixed audio, Unsure |
| lightingSetup | Lighting Setup | dropdown | involvesFilming in [yes, unsure] | No planned lighting, Natural light only, Basic fixed lighting, Controlled lighting setup, Studio lighting setup, Unsure |


## R1-S5 — People & Responsibilities

Purpose: Identify who is involved and whether responsibilities are overloaded.

Continue button: **Continue to Post-Production & Delivery**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| onCameraPeopleList | Who will appear on camera or contribute? | people-list-or-unsure | True |  |
| projectLead | Who will lead or produce the project? | people-list-or-unsure | True |  |
| technicalOperators | Who will operate technical systems during filming? | people-roles-list | involvesFilming in [yes, unsure] |  |
| externalCrewExpected | Are external crew or specialists expected? | yes-no-unsure | True |  |
| unknownResponsibilities | Are any key responsibilities currently unknown? | yes-no | True |  |


## R1-S6 — Post-Production & Delivery

Purpose: Identify what must happen after filming or recording.

Continue button: **Build Detailed Budget Plan**

| ID | Label | Type | Required | Options |
| --- | --- | --- | --- | --- |
| editingLevel | What level of editing is required? | dropdown | True | Simple assembly edit, Standard edit, Multicam edit, High-polish creative edit, Trailer/social-first edit, Unsure |
| needsAudioPost | Is audio cleanup, sound design, or final mixing required? | yes-no-unsure | True |  |
| needsColourFinish | Is colour correction, grading, or visual finishing required? | yes-no-unsure | True |  |
| needsGraphicsVfxMotion | Are graphics, VFX, or motion graphics required? | yes-no-unsure | True |  |
| finalDeliverables | What final deliverables are required? | multi-select | True | Full master export, YouTube upload version, Patreon upload version, Trailer, Teaser, TikTok clips, Instagram Reels, YouTube Shorts, Thumbnail, Caption file, Audio-only version, Archive copy, Backup copy, Metadata/descriptions |



---

# FILE: ADAPTIVE_RULES_SPEC.md

# Adaptive Round 2 Question Sets

| ID | Title | Category | Triggers | Must Ask | Creates Budget Lines | Safety Fallback |
| --- | --- | --- | --- | --- | --- | --- |
| AQS-SCRIPT | Script & Structure | Pre-Production | needsScriptOrOutline in [yes, unsure] | writer<br>draftRounds<br>scriptEdit<br>tableRead<br>rehearsal | writerFee<br>scriptEditor<br>revisionTime<br>tableRead | storyboard<br>shotList<br>rehearsal |
| AQS-RESEARCH | Research, Rights & Clearance | Pre-Production | needsResearchRightsFactCheck in [yes, unsure] | researchDepth<br>archiveMaterials<br>thirdPartyContent<br>factualChecking | researcherDays<br>factCheck<br>clearance<br>archiveLicence | rightsClearance<br>E&OIfNeeded |
| AQS-PEOPLE | Cast, Presenters & Contributors | Production | hasOnCameraPeople in [yes, unsure] | names<br>roles<br>fees<br>days<br>travel<br>releases<br>wardrobe<br>makeup<br>nameCards | castFees<br>contributorExpenses<br>releaseForms<br>wardrobeMakeup<br>lowerThirds | usageBuyout<br>extras<br>chaperone |
| AQS-FILMING | Filming Setup | Production | involvesFilming in [yes, unsure] | filmingSchedule<br>locations<br>crew<br>equipment<br>storage<br>dataBackup | coreCrew<br>camera<br>audio<br>lighting<br>storage<br>location | allProductionCrew<br>travel<br>catering<br>permissions |
| AQS-CAMERA | Camera Requirements | Production | cameraSetup not in [No camera / audio-only, null] | cameraCount<br>operators<br>lenses<br>supports<br>media<br>sync | cameraBody<br>lens<br>support<br>media<br>operator | assistantCamera<br>extraStorage<br>multicamEdit |
| AQS-LIVE-SWITCH | Live Switching / Vision Mixer | Production | cameraSetup == Live-switched multicam | feedCount<br>switcher<br>operator<br>ISORecording<br>backupCapture | visionMixer<br>switcherHardware<br>monitor<br>cables<br>operator | multicamEditAlternative |
| AQS-AUDIO | Audio Capture | Production | audioSetup not in [null, No audio] | micCount<br>monitoring<br>recorder<br>sync<br>soundOperator | soundRecordist<br>micKit<br>recorder<br>batteries | audioCleanup<br>ADR |
| AQS-LIGHTING | Lighting Requirements | Production | lightingSetup not in [null, No planned lighting] | lightingPlan<br>operator<br>power<br>stands<br>otherDuties | lightingKit<br>gafferOrOperatorIfNeeded | colourCorrection<br>gaffer |
| AQS-LOCATIONS | Locations & Practical Logistics | Production | involvesFilming in [yes, unsure] | locations<br>permissions<br>power<br>internet<br>parking<br>welfare<br>greenRoom | locationFees<br>permits<br>parking<br>welfare | travel<br>accommodation<br>cleaning |
| AQS-PROPS-COSTUME | Art, Props, Costume & Makeup | Production | hasOnCameraPeople in [yes, unsure] or needsOriginalVisualAssets in [yes, unsure] or needsScriptOrOutline in [yes, unsure] | props<br>setDressing<br>costume<br>makeup<br>continuity | props<br>setDressing<br>costume<br>makeup | heroProps<br>consumables<br>wardrobeAssistant |
| AQS-MEDIA | Media Management & Data Workflow | Post-Production | involvesFilming in [yes, unsure] or cameraSetup in [Two cameras, Three or more cameras, Live-switched multicam] | ingest<br>backup<br>proxy<br>sync<br>archive | ingestTime<br>drives<br>proxyCreation<br>syncing<br>archiveStorage | dataWrangler<br>checksum |
| AQS-EDIT | Editing & Revisions | Post-Production | editingLevel is not null | editor<br>days<br>revisions<br>reviewers<br>editComplexity | editorDays<br>revisionDays<br>assistantEditorIfNeeded | editProducer<br>reviewPlatform |
| AQS-PICTURE | Picture Finishing, Colour, Graphics & VFX | Post-Production | needsColourFinish in [yes, unsure] or needsGraphicsVfxMotion in [yes, unsure] or needsOriginalVisualAssets in [yes, unsure] | colour<br>graphics<br>motionGraphics<br>VFX<br>thumbnail | colourist<br>graphics<br>VFX<br>thumbnailDesign | shotMatching<br>lowerThirds |
| AQS-SOUND | Sound Post, Music & Voiceover | Post-Production | needsAudioPost in [yes, unsure] or needsMusicVoiceoverSound in [yes, unsure] | dialogueEdit<br>noiseReduction<br>music<br>voiceover<br>mix<br>loudness | soundEditor<br>musicLicence<br>VO<br>finalMix<br>loudnessCheck | Foley<br>ADR<br>stems |
| AQS-DELIVERABLES | Deliverables, Captions & QC | Deliverables | requiredOutputVersions not empty or finalDeliverables not empty | versions<br>captions<br>QC<br>metadata<br>archive<br>backup | exports<br>captions<br>QC<br>metadata<br>archive | cleanVersion<br>audioOnly<br>stems |
| AQS-MARKETING | Marketing Clips & Release Assets | Marketing Outputs | marketingClipStrategy not in [No social clip strategy required, null] or secondaryReleaseChannels contains social channel | clipCount<br>sourceContent<br>CTA<br>aspectRatios<br>captions | socialCutdowns<br>verticalExports<br>captionedClips<br>CTAAssets | trailer<br>teaser<br>thumbnail |
| AQS-EQUIPMENT-ADMIN | Equipment Requirement & Admin Reconciliation | Admin/Equipment | any equipment budget line exists | requiredQuantity<br>purchaseCost<br>hireCost<br>adminStatus<br>reasonRequired | fullRequirementValue<br>productionBudgetRequest | companyInvestmentRequest<br>alternativeSupplied |



---

# FILE: LOCKED_VALIDATION_MATRIX.md

# Locked Validation Matrix

Codex must implement this matrix exactly as executable structured data. Codex may choose architecture, but must not simplify, merge, rename, remove, or reinterpret any rule.


## A. Production Identity, Format & Scale

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A001 | episodeCount > 1 | episodeStructure<br>perEpisodeDeliverables<br>recurringAssets<br>recurringCastCrew<br>recurringLocations | episodeLevelCosts<br>recurringAssetCosts<br>deliverablesPerEpisode | seriesBudgetView | episodeSpecificCosts<br>recurringCosts<br>contingency | Warn if a multi-episode production contains one-off post, deliverable, location, cast, or crew costs that should multiply per episode. |  |
| A002 | episodeCount == 1 | standaloneOrPilotIntent<br>futureReuseOfAssets | singleProductionBudget<br>optionalPitchOrSizzleAssets | futureSeriesReuseNotes | seriesLevelCosts | Flag reusable assets that are needed but costed only as disposable one-off work. |  |
| A003 | runtimeMinutes > 20 | editComplexity<br>storageEstimate<br>captionLength<br>musicDuration<br>reviewTime | additionalEditDays<br>captionCost<br>storageCost<br>archiveCost | assistantEditor | longFormQC<br>transcript | Flag if edit days are too low for runtime and footage complexity. |  |
| A004 | productionFormat == 'Studio video episode' | studioSetup<br>cameraCount<br>audioSetup<br>lightingSetup<br>setDressing<br>recurringFormatAssets | studioProductionCrew<br>cameraAudioLightingEquipment<br>setDressingIfNeeded | standingGraphicPackage | locationAlternatives<br>studioHire<br>rehearsal | Flag if a studio episode has no defined camera, audio, lighting, or set plan. |  |
| A005 | productionFormat == 'Sketch/comedy video' | scriptOrOutline<br>performers<br>props<br>costume<br>locations<br>soundDesign | scriptDevelopment<br>cast<br>props<br>costume<br>edit<br>soundPost | storyboard<br>shotList | VFX<br>graphics<br>music | Flag if scripted/comedy narrative content has no pre-production time. |  |
| A006 | productionFormat == 'Documentary/interview' | contributors<br>research<br>locations<br>archiveMaterial<br>releaseForms | research<br>interviewFilming<br>travel<br>releases<br>editing<br>transcript | factChecking | scriptedContentCosts<br>archiveLicences | Flag if contributors appear but releases are not included. |  |
| A007 | productionFormat == 'Live event recording' | eventDuration<br>cameraCount<br>audioFeed<br>liveSwitch<br>crewAccess<br>backupCapture | cameraCrew<br>soundCrew<br>storage<br>liveCapture<br>travel | visionMixer<br>dataWrangler<br>backupRecording | eventPermissions<br>livestreamTech | High risk if no backup audio/video capture is planned. |  |
| A008 | productionFormat == 'Trailer/teaser' | sourceFootageAvailability<br>targetRuntime<br>music<br>graphics<br>releaseChannel | editor<br>music<br>graphics<br>captions<br>exports | voiceover<br>motionGraphics | fullProductionCostsIfNewFilmingNeeded | Warn if trailer requires footage that does not yet exist. |  |
| A009 | productionFormat == 'Social campaign' | clipCount<br>formats<br>aspectRatios<br>schedule<br>sourceContent<br>CTA | socialEdits<br>captions<br>thumbnails<br>platformVersions | batchEditRate | masterVideo<br>campaignGraphics | Flag if one edit is budgeted but multiple versions/posts are requested. |  |
| A010 | mainReleaseChannel == 'YouTube — free public release' | thumbnailPlan<br>captionPlan<br>metadata<br>publicSafeMusic<br>releaseForms<br>socialGrowthClips | youtubeMaster<br>captions<br>thumbnail<br>metadataCopy<br>publicMusicRights<br>releaseForms | trailer<br>socialClips | patreonVersion | Flag if YouTube release lacks thumbnail, captions, public-safe music, or releases. |  |
| A011 | mainReleaseChannel == 'Patreon — paid/exclusive release' | paidVersion<br>teaserStrategy<br>paidContentValue<br>patreonDescription<br>spoilerLimits | patreonMaster<br>paidVersionExport<br>thumbnailArtwork<br>teaserClips | freePreviewCut | youtubePublicVersion | Flag if paid content has no teaser/conversion plan or no paid-value explanation. |  |
| A012 | mainReleaseChannel == 'Both YouTube and Patreon' | differenceBetweenFreeAndPaidVersions<br>separateExports<br>separateMetadata<br>thumbnailDifferences<br>CTAPlan | youtubeMaster<br>patreonMaster<br>versioning<br>metadataCopy<br>thumbnailsIfDifferent | separateCTAs | singleVersionFallback | Flag if both channels use identical strategy without explanation. |  |
| A013 | marketingClipStrategy contains 'Growth strategy' | clipSource<br>clipCount<br>CTA<br>targetPlatforms | freeContentSocialCutdowns<br>captions<br>verticalExports | youtubeSubscribeCTA | patreonTeaserClips | Flag if social clips do not point viewers toward YouTube/subscriber growth. |  |
| A014 | marketingClipStrategy contains 'Monetisation strategy' | patreonClipSource<br>spoilerLimits<br>CTA<br>clipCount | paidContentTeaserClips<br>captions<br>verticalExports<br>patreonCTAGraphics | freePreviewVersion | youtubeGrowthClips | Flag if teaser clips reveal too much or lack Patreon CTA. |  |
| A015 | targetDeliveryDate is soon or impossible against schedule | rushRequirements<br>filmingToPostTimeline<br>approvalRounds<br>releaseDeadlineReason | rushEditCosts<br>extraCrew<br>expeditedDelivery | additionalContingency | nonRushWorkflow | Flag schedule risk if timeline is unrealistic. |  |


## B. Development & Pre-Production

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B001 | needsScriptOrOutline == yes | writer<br>draftRounds<br>scriptEdit<br>tableRead<br>scriptApproval | writerFee<br>scriptEditor<br>revisionTime<br>tableRead | scriptSupervisor<br>rehearsals | unscriptedPlanning | Flag if scripted content has no writer or development time allocated. |  |
| B002 | needsScriptOrOutline == unsure | formatComplexity<br>dialogueNeeds<br>sceneCount<br>contributors<br>structureNeed | developmentTimePlaceholder | structuredOutline | fullScriptwriting | Flag creative structure unresolved. |  |
| B003 | needsResearchRightsFactCheck == yes | researchDepth<br>sourceTypes<br>factualSensitivity<br>approvalMethod | researcherDays<br>factChecking<br>researchArchive | rightsClearance | researchNotRequired | Flag factual content with no fact-checking path. |  |
| B004 | archiveMaterialUsed == true | archiveType<br>owner<br>licenceTerms<br>usageScope<br>duration | archiveLicence<br>clearanceTime<br>legalReview | alternateSourceBudget | originalFilmingAlternative | Flag if archive is assumed free. |  |
| B005 | rightsUnknown == true or publicOrPaidRelease == true | musicRights<br>clipRights<br>logoRights<br>brandVisibility<br>thirdPartyMaterial | clearanceCosts<br>legalReview | rightsLog | EandOIfNeeded | Flag if public/paid release has unknown rights. |  |
| B006 | locationScoutingNeeded == true | locationCount<br>scoutDays<br>travel<br>photos<br>accessConstraints | locationScout<br>scoutTravel<br>locationPhotos | testVisit | locationManager | Flag if location is not confirmed before shoot. |  |
| B007 | hasOnCameraPeople == yes and peopleNamed == false | numberNeeded<br>typeNeeded<br>recruitmentMethod<br>fees | castingResearch<br>contributorBooking | contributorReleases | agencyFees | Flag if people are required but unnamed. |  |
| B008 | rehearsalsNeeded == true | rehearsalDays<br>castPresent<br>crewPresent<br>venue | rehearsalFees<br>venue<br>travel | tableRead | noRehearsal | Flag if complex scripted content has no rehearsal. |  |
| B009 | storyboardOrShotListNeeded == true | whoPrepares<br>complexity<br>sceneCount | storyboardArtist<br>shotListPrep<br>directorPrep | previsualisation | none | Flag if complex shoot has no shot plan. |  |
| B010 | testFilmingNeeded == true | purpose<br>location<br>equipment<br>crew | testFilmingDay<br>equipmentUse<br>reviewTime | cameraAudioTest | none | Flag if risky setup has no test. |  |
| B011 | multiDayShoot == true or multiLocationShoot == true | schedule<br>callSheets<br>riskAssessment<br>logistics | productionPlanningDays<br>productionManagerTime | productionCoordinator | none | Flag if multi-day/multi-location shoot has no planning time. |  |
| B012 | riskAssessmentNeeded == true or involvesFilming == yes | locationHazards<br>stunts<br>publicSpace<br>equipmentRisks | riskAssessmentPrep<br>safetyOfficerIfNeeded | insuranceReview | safetyEquipment | Flag if hazards exist but no safety budget. |  |


## C. Cast, Talent, Contributors & On-Camera People

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C001 | hasOnCameraPeople == yes | names<br>roles<br>feeBasis<br>days<br>travel<br>releaseForms | castContributorFees<br>travel<br>releaseForms | wardrobe<br>makeup<br>nameCards | extrasBackground | Flag if people appear but release forms are missing. |  |
| C002 | presentersRequired == true | presenterFee<br>prepDays<br>wardrobe<br>autocueOrScript | presenterFee<br>prepTime<br>travel | makeup<br>wardrobe | voiceover | Flag if presenter is also assigned incompatible technical roles. |  |
| C003 | actorsOrPerformersRequired == true | castCount<br>rehearsal<br>usage<br>agency | castFees<br>rehearsal<br>usageBuyout | costume<br>makeup | extras | Flag if usage rights are not specified. |  |
| C004 | contributorsOrIntervieweesRequired == true | consent<br>release<br>expenses<br>scheduling | contributorExpenses<br>releaseForms | transcript<br>interviewPrep | archive | Flag if contributor release is missing. |  |
| C005 | backgroundArtistsRequired == true | quantity<br>days<br>wardrobe<br>releaseForms | extrasFees<br>holdingArea<br>catering | chaperoneIfMinors | crowdControl | Flag if extras are unpaid but commercial/public release. |  |
| C006 | voiceoverRequired == true | voiceArtist<br>script<br>recordingMethod<br>usage | voiceoverArtist<br>studioOrRemoteRecording<br>voiceoverEdit | ADRBooth | textCards | Flag if narration selected but no script/recording budget. |  |
| C007 | minorsInvolved == true | age<br>guardian<br>chaperone<br>licences | chaperone<br>permissions<br>safeguarding | legalReview | schoolParentPermits | High-priority compliance flag for minors. |  |
| C008 | animalsInvolved == true | handler<br>welfare<br>insurance<br>locationApproval | animalHandler<br>additionalInsurance | safetyOfficer | cleaningLocationRestoration | Flag as specialist production risk. |  |
| C009 | publicOrPaidRelease == true and hasOnCameraPeople == yes | territory<br>duration<br>platform<br>exclusivity | usageBuyoutFeesIfRequired | contractReview | none | Flag if usage terms are missing for public/paid release. |  |


## D. Production Crew & On-Set Roles

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D001 | involvesFilming in [yes, unsure] | director<br>cameraOperator<br>audioResponsible<br>lightingResponsible<br>dataResponsible | coreCrewOrInternalAssignments | producerDirectorSplit | fullCrewList | Flag if no responsible person is assigned for core roles. |  |
| D002 | needsScriptOrOutline == yes or cameraSetup in [Three or more cameras, Live-switched multicam] | directorPrepDays<br>shootDays<br>postNotes | directorFeeOrTime | assistantDirectorIfComplex | creativeDirector | Flag if scripted/multicamera shoot has no director. |  |
| D003 | multiDayShoot == true or filmingDays > 1 | schedule<br>callSheets<br>crewContinuity | productionManagerOrCoordinator<br>callSheetPrep | runner | unitBaseLogistics | Flag if no schedule owner. |  |
| D004 | cameraSetup == Single camera | operator<br>support<br>lens<br>storage<br>sync | cameraOperator<br>cameraKit | assistantCameraIfComplex | multicamItems | Flag if camera operator is assigned incompatible simultaneous tasks. |  |
| D005 | cameraSetup == Two cameras | operators<br>lockedOffVsOperated<br>syncMethod<br>storageNeeds | secondCamera<br>extraMedia<br>syncing | multicamEditor | visionMixer | Flag if no sync plan. |  |
| D006 | cameraSetup == Three or more cameras | cameraCount<br>operators<br>monitoring<br>sync<br>dataWorkflow | multipleCameras<br>operators<br>media<br>dataBackup | visionMixer<br>dataWrangler | extraStorage | Flag if no data workflow. |  |
| D007 | cameraSetup == Live-switched multicam | feedCount<br>switcher<br>operator<br>recordingMethod<br>backupCapture | visionMixer<br>switcher<br>monitors<br>cables<br>operator | backupISORecording | multicamEdit | Flag if no backup recording planned. |  |
| D008 | audioSetup in [Multiple microphones, Radio/lavalier microphones, Boom microphone, Live mixed audio] | micCount<br>mixer<br>monitoring<br>sync<br>recorder | soundRecordist<br>micKit<br>recorder | boomOpOrAudioAssistant | postAudioCleanup | Flag if no one monitors audio live. |  |
| D009 | audioSetup == Camera audio only | whyAcceptable<br>environment<br>backup | audioRiskPlaceholder | externalMic | soundRecordist | Warn that camera audio may be unsuitable for professional/public content. |  |
| D010 | lightingSetup == Basic fixed lighting | whoSetsLights<br>whoOperatesLights<br>setupTime<br>power<br>otherDuties | basicLightingKitIfNotOwned | roleOverloadCheck | lightingOperator<br>gaffer | Flag if same person handles too many live duties. |  |
| D011 | lightingSetup in [Controlled lighting setup, Studio lighting setup] | lightingPlan<br>kit<br>rigging<br>operator<br>power | gafferOrLightingTech<br>lights<br>stands<br>power | sparkOrAssistant | basicLighting | Flag if controlled/studio lighting has no lighting specialist. |  |
| D012 | externalCrewExpected in [yes, unsure] | specialistType<br>dayRate<br>supplierContact<br>availability | specialistFee | adminSupplierMatch | internalAlternative | Admin review required. |  |
| D013 | dataBackupNeeded == true or cameraSetup in [Two cameras, Three or more cameras, Live-switched multicam] | whoHandlesBackup<br>whenBackupsOccur<br>mediaCount | dataWranglerTime<br>drives | checksumSoftware | none | Flag if no backup plan for paid or large-footage shoot. |  |
| D014 | livestreamRequired == true | platform<br>internet<br>encoder<br>operator<br>backup | livestreamTech<br>streamingKit<br>internetBackup | backupConnection | eventRecordingOnly | Flag if livestream depends on venue Wi-Fi only. |  |


## E. Role Overload Validation

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E001 | roleAssignment contains camera + sound | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Add sound recordist<br>Simplify audio<br>Use fixed camera | roleOverloadReview | This person may not be able to monitor picture and audio properly at the same time. | crew<br>equipment |
| E002 | roleAssignment contains camera + lighting adjustments | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Use fixed lighting<br>Add lighting operator<br>Pre-light scene | roleOverloadReview | Lighting changes may interrupt camera operation. | crew<br>prep time |
| E003 | roleAssignment contains vision mixing + audio monitoring | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Add audio operator<br>Record ISO feeds<br>Simplify setup | roleOverloadReview | Live switching and audio monitoring are both active technical roles. | crew<br>backup equipment |
| E004 | roleAssignment contains producer + directing + technical operation + logistics | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Add runner/production assistant<br>Split directing/producing<br>Reduce technical complexity | roleOverloadReview | The production lead may be overloaded. | crew/support |
| E005 | roleAssignment contains editor + graphics + sound mix + captions + thumbnails | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Add separate graphics/sound/caption lines<br>Increase edit days | roleOverloadReview | Post-production workload may be underestimated. | post budget |
| E006 | roleAssignment contains cast member + technical role while appearing on camera | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Reassign technical role<br>Add crew<br>Reduce complexity | roleOverloadReview | On-camera role may conflict with technical duties. | crew/equipment |
| E007 | roleAssignment contains no assigned data backup owner | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Assign data wrangler<br>Assign producer backup task | roleOverloadReview | No responsible person has been assigned for footage security. | drives/time |
| E008 | roleAssignment contains no assigned release/permission owner | conflictingRoles<br>personResponsible<br>acceptOrRevise | budgetImpactIfFixSelected | Assign production manager/coordinator | roleOverloadReview | Contributor/location paperwork may be missed. | admin/prep time |


## F. Equipment Requirement & Admin Reconciliation

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F001 | involvesFilming in [yes, unsure] | requiredCameraSoundLightingStorageList | fullEquipmentRequirementAsIfNothingOwned | ownedByPlanuf<br>hire<br>purchase<br>contributorSupplied | equipmentNotRequested | Flag if filming has no camera/audio/storage. |  |
| F002 | cameraSetup != No camera / audio-only | cameraBodies<br>lenses<br>supports<br>batteries<br>media | purchaseOrHireValueForEachCameraSetup | ownedBodiesLenses<br>hireRemaining<br>purchaseUpgrade | extraCameraAccessories | Flag if camera bodies listed without lenses/media. |  |
| F003 | GH5LevelCameraRequired == true | quantity<br>lensNeeds<br>rigSupport<br>media | GH5LevelBodyDefault<br>lensMediaPlaceholders | updatePrice<br>mapToOwnedGH5OrEquivalent | cameraAlternative | Admin price date check. |  |
| F004 | radioMicsRequired == true | quantity<br>sparePacks<br>batteries<br>receiverRecorder | radioMicKits<br>batteries<br>recorder | ownedKits<br>hireExtra | boomMicAlternative | Flag if mic count is lower than speaking people. |  |
| F005 | boomMicRequired == true | operator<br>boomPole<br>recorder | boomKit<br>boomOperator | ownedBoomKit | radioMicAlternative | Flag if no operator assigned. |  |
| F006 | lightingKitRequired == true | type<br>numberOfLights<br>stands<br>power | lights<br>stands<br>diffusion<br>cables | ownedLighting<br>hire<br>purchase | gafferLightingOperator | Flag if lights selected without power/stands. |  |
| F007 | visionMixerRequired == true or cameraSetup == Live-switched multicam | inputs<br>outputs<br>recording<br>operator | mixerHardware<br>monitor<br>cables<br>operator | ownedMixer<br>hire<br>purchase | multicamEditAlternative | Flag if live switch selected without operator. |  |
| F008 | storageMediaRequired == true or cameraSetup in [Two cameras, Three or more cameras, Live-switched multicam] | expectedFootageVolume<br>fileFormat<br>backupCount | cards<br>SSDs<br>hardDrives<br>NASArchive | ownedStorage<br>buyDrives | cloudBackup | Flag if multi-camera shoot lacks storage budget. |  |
| F009 | droneRequired == true | operator<br>permissions<br>insurance | droneHireOrOperator<br>permits | approvedSupplierOnly | alternativeAerialFootage | Compliance/risk flag. |  |
| F010 | teleprompterRequired == true | script<br>operator<br>device | autocueKit<br>operator | ownedTabletRig | printedScript | Flag if presenter is script-heavy and no prompt method. |  |
| F011 | streamingEquipmentRequired == true | encoder<br>internet<br>backup<br>capture | encoder<br>captureCards<br>cables<br>streamingTech | ownedHirePurchase | recordOnlyAlternative | Flag if no internet backup. |  |
| F012 | equipmentReconciliationStatus changed | adminReconciliationStatus<br>reason<br>replacementItemIfAlternative | recalculateEquipmentTotals | companyInvestmentDecision | manualReview | Admin approval required for moving equipment between production and company budget. |  |


## G. Locations, Studios & Practical Logistics

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G001 | External location required | External location required details<br>External location required quantity/scope<br>External location required owner/responsible person | External location required budget line(s) | External location required recommended support | External location required fallback review item | Flag if external location required is relevant but not budgeted or resolved. |  |
| G002 | Studio required | Studio required details<br>Studio required quantity/scope<br>Studio required owner/responsible person | Studio required budget line(s) | Studio required recommended support | Studio required fallback review item | Flag if studio required is relevant but not budgeted or resolved. |  |
| G003 | Multiple locations | Multiple locations details<br>Multiple locations quantity/scope<br>Multiple locations owner/responsible person | Multiple locations budget line(s) | Multiple locations recommended support | Multiple locations fallback review item | Flag if multiple locations is relevant but not budgeted or resolved. |  |
| G004 | Public location | Public location details<br>Public location quantity/scope<br>Public location owner/responsible person | Public location budget line(s) | Public location recommended support | Public location fallback review item | Flag if public location is relevant but not budgeted or resolved. |  |
| G005 | No reliable power | No reliable power details<br>No reliable power quantity/scope<br>No reliable power owner/responsible person | No reliable power budget line(s) | No reliable power recommended support | No reliable power fallback review item | Flag if no reliable power is relevant but not budgeted or resolved. |  |
| G006 | No reliable internet | No reliable internet details<br>No reliable internet quantity/scope<br>No reliable internet owner/responsible person | No reliable internet budget line(s) | No reliable internet recommended support | No reliable internet fallback review item | Flag if no reliable internet is relevant but not budgeted or resolved. |  |
| G007 | Dressing/green room needed | Dressing/green room needed details<br>Dressing/green room needed quantity/scope<br>Dressing/green room needed owner/responsible person | Dressing/green room needed budget line(s) | Dressing/green room needed recommended support | Dressing/green room needed fallback review item | Flag if dressing/green room needed is relevant but not budgeted or resolved. |  |
| G008 | Toilets/welfare not available | Toilets/welfare not available details<br>Toilets/welfare not available quantity/scope<br>Toilets/welfare not available owner/responsible person | Toilets/welfare not available budget line(s) | Toilets/welfare not available recommended support | Toilets/welfare not available fallback review item | Flag if toilets/welfare not available is relevant but not budgeted or resolved. |  |
| G009 | Overnight travel required | Overnight travel required details<br>Overnight travel required quantity/scope<br>Overnight travel required owner/responsible person | Overnight travel required budget line(s) | Overnight travel required recommended support | Overnight travel required fallback review item | Flag if overnight travel required is relevant but not budgeted or resolved. |  |


## H. Art Department, Props & Set Dressing

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H001 | Props required | Props required details<br>Props required quantity/scope<br>Props required owner/responsible person | Props required budget line(s) | Props required recommended support | Props required fallback review item | Flag if props required is relevant but not budgeted or resolved. |  |
| H002 | Hero props required | Hero props required details<br>Hero props required quantity/scope<br>Hero props required owner/responsible person | Hero props required budget line(s) | Hero props required recommended support | Hero props required fallback review item | Flag if hero props required is relevant but not budgeted or resolved. |  |
| H003 | Consumable props required | Consumable props required details<br>Consumable props required quantity/scope<br>Consumable props required owner/responsible person | Consumable props required budget line(s) | Consumable props required recommended support | Consumable props required fallback review item | Flag if consumable props required is relevant but not budgeted or resolved. |  |
| H004 | Printed/in-world materials required | Printed/in-world materials required details<br>Printed/in-world materials required quantity/scope<br>Printed/in-world materials required owner/responsible person | Printed/in-world materials required budget line(s) | Printed/in-world materials required recommended support | Printed/in-world materials required fallback review item | Flag if printed/in-world materials required is relevant but not budgeted or resolved. |  |
| H005 | Set dressing required | Set dressing required details<br>Set dressing required quantity/scope<br>Set dressing required owner/responsible person | Set dressing required budget line(s) | Set dressing required recommended support | Set dressing required fallback review item | Flag if set dressing required is relevant but not budgeted or resolved. |  |
| H006 | Construction/build required | Construction/build required details<br>Construction/build required quantity/scope<br>Construction/build required owner/responsible person | Construction/build required budget line(s) | Construction/build required recommended support | Construction/build required fallback review item | Flag if construction/build required is relevant but not budgeted or resolved. |  |
| H007 | Breakaway/special props | Breakaway/special props details<br>Breakaway/special props quantity/scope<br>Breakaway/special props owner/responsible person | Breakaway/special props budget line(s) | Breakaway/special props recommended support | Breakaway/special props fallback review item | Flag if breakaway/special props is relevant but not budgeted or resolved. |  |
| H008 | Prop weapons/weapons-like items | Prop weapons/weapons-like items details<br>Prop weapons/weapons-like items quantity/scope<br>Prop weapons/weapons-like items owner/responsible person | Prop weapons/weapons-like items budget line(s) | Prop weapons/weapons-like items recommended support | Prop weapons/weapons-like items fallback review item | Flag if prop weapons/weapons-like items is relevant but not budgeted or resolved. |  |


## I. Costume, Wardrobe, Hair & Makeup

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I001 | Characters/performers = yes | Characters/performers = yes details<br>Characters/performers = yes quantity/scope<br>Characters/performers = yes owner/responsible person | Characters/performers = yes budget line(s) | Characters/performers = yes recommended support | Characters/performers = yes fallback review item | Flag if characters/performers = yes is relevant but not budgeted or resolved. |  |
| I002 | Period/fantasy/stylised look | Period/fantasy/stylised look details<br>Period/fantasy/stylised look quantity/scope<br>Period/fantasy/stylised look owner/responsible person | Period/fantasy/stylised look budget line(s) | Period/fantasy/stylised look recommended support | Period/fantasy/stylised look fallback review item | Flag if period/fantasy/stylised look is relevant but not budgeted or resolved. |  |
| I003 | Multiple shoot days | Multiple shoot days details<br>Multiple shoot days quantity/scope<br>Multiple shoot days owner/responsible person | Multiple shoot days budget line(s) | Multiple shoot days recommended support | Multiple shoot days fallback review item | Flag if multiple shoot days is relevant but not budgeted or resolved. |  |
| I004 | Makeup required | Makeup required details<br>Makeup required quantity/scope<br>Makeup required owner/responsible person | Makeup required budget line(s) | Makeup required recommended support | Makeup required fallback review item | Flag if makeup required is relevant but not budgeted or resolved. |  |
| I005 | SFX makeup/prosthetics | SFX makeup/prosthetics details<br>SFX makeup/prosthetics quantity/scope<br>SFX makeup/prosthetics owner/responsible person | SFX makeup/prosthetics budget line(s) | SFX makeup/prosthetics recommended support | SFX makeup/prosthetics fallback review item | Flag if sfx makeup/prosthetics is relevant but not budgeted or resolved. |  |
| I006 | Wigs/facial hair required | Wigs/facial hair required details<br>Wigs/facial hair required quantity/scope<br>Wigs/facial hair required owner/responsible person | Wigs/facial hair required budget line(s) | Wigs/facial hair required recommended support | Wigs/facial hair required fallback review item | Flag if wigs/facial hair required is relevant but not budgeted or resolved. |  |
| I007 | Costume changes required | Costume changes required details<br>Costume changes required quantity/scope<br>Costume changes required owner/responsible person | Costume changes required budget line(s) | Costume changes required recommended support | Costume changes required fallback review item | Flag if costume changes required is relevant but not budgeted or resolved. |  |


## J. Stunts, Action, Safety & Special Physical Effects

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| J001 | Stunts/action required | Stunts/action required details<br>Stunts/action required quantity/scope<br>Stunts/action required owner/responsible person | Stunts/action required budget line(s) | Stunts/action required recommended support | Stunts/action required fallback review item | Flag if stunts/action required is relevant but not budgeted or resolved. |  |
| J002 | Fight choreography required | Fight choreography required details<br>Fight choreography required quantity/scope<br>Fight choreography required owner/responsible person | Fight choreography required budget line(s) | Fight choreography required recommended support | Fight choreography required fallback review item | Flag if fight choreography required is relevant but not budgeted or resolved. |  |
| J003 | Intimacy/sensitive performance | Intimacy/sensitive performance details<br>Intimacy/sensitive performance quantity/scope<br>Intimacy/sensitive performance owner/responsible person | Intimacy/sensitive performance budget line(s) | Intimacy/sensitive performance recommended support | Intimacy/sensitive performance fallback review item | Flag if intimacy/sensitive performance is relevant but not budgeted or resolved. |  |
| J004 | Fire/smoke/haze required | Fire/smoke/haze required details<br>Fire/smoke/haze required quantity/scope<br>Fire/smoke/haze required owner/responsible person | Fire/smoke/haze required budget line(s) | Fire/smoke/haze required recommended support | Fire/smoke/haze required fallback review item | Flag if fire/smoke/haze required is relevant but not budgeted or resolved. |  |
| J005 | Rain/wind/dust practical FX | Rain/wind/dust practical FX details<br>Rain/wind/dust practical FX quantity/scope<br>Rain/wind/dust practical FX owner/responsible person | Rain/wind/dust practical FX budget line(s) | Rain/wind/dust practical FX recommended support | Rain/wind/dust practical FX fallback review item | Flag if rain/wind/dust practical fx is relevant but not budgeted or resolved. |  |
| J006 | Explosions/sparks/pyro | Explosions/sparks/pyro details<br>Explosions/sparks/pyro quantity/scope<br>Explosions/sparks/pyro owner/responsible person | Explosions/sparks/pyro budget line(s) | Explosions/sparks/pyro recommended support | Explosions/sparks/pyro fallback review item | Flag if explosions/sparks/pyro is relevant but not budgeted or resolved. |  |
| J007 | Animal/vehicle action | Animal/vehicle action details<br>Animal/vehicle action quantity/scope<br>Animal/vehicle action owner/responsible person | Animal/vehicle action budget line(s) | Animal/vehicle action recommended support | Animal/vehicle action fallback review item | Flag if animal/vehicle action is relevant but not budgeted or resolved. |  |
| J008 | Medical support needed | Medical support needed details<br>Medical support needed quantity/scope<br>Medical support needed owner/responsible person | Medical support needed budget line(s) | Medical support needed recommended support | Medical support needed fallback review item | Flag if medical support needed is relevant but not budgeted or resolved. |  |


## K. Travel, Accommodation, Catering & Unit Logistics

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| K001 | Travel required | Travel required details<br>Travel required quantity/scope<br>Travel required owner/responsible person | Travel required budget line(s) | Travel required recommended support | Travel required fallback review item | Flag if travel required is relevant but not budgeted or resolved. |  |
| K002 | Mileage required | Mileage required details<br>Mileage required quantity/scope<br>Mileage required owner/responsible person | Mileage required budget line(s) | Mileage required recommended support | Mileage required fallback review item | Flag if mileage required is relevant but not budgeted or resolved. |  |
| K003 | Equipment transport required | Equipment transport required details<br>Equipment transport required quantity/scope<br>Equipment transport required owner/responsible person | Equipment transport required budget line(s) | Equipment transport required recommended support | Equipment transport required fallback review item | Flag if equipment transport required is relevant but not budgeted or resolved. |  |
| K004 | Accommodation required | Accommodation required details<br>Accommodation required quantity/scope<br>Accommodation required owner/responsible person | Accommodation required budget line(s) | Accommodation required recommended support | Accommodation required fallback review item | Flag if accommodation required is relevant but not budgeted or resolved. |  |
| K005 | Catering required | Catering required details<br>Catering required quantity/scope<br>Catering required owner/responsible person | Catering required budget line(s) | Catering required recommended support | Catering required fallback review item | Flag if catering required is relevant but not budgeted or resolved. |  |
| K006 | Dietary requirements | Dietary requirements details<br>Dietary requirements quantity/scope<br>Dietary requirements owner/responsible person | Dietary requirements budget line(s) | Dietary requirements recommended support | Dietary requirements fallback review item | Flag if dietary requirements is relevant but not budgeted or resolved. |  |
| K007 | Long filming day | Long filming day details<br>Long filming day quantity/scope<br>Long filming day owner/responsible person | Long filming day budget line(s) | Long filming day recommended support | Long filming day fallback review item | Flag if long filming day is relevant but not budgeted or resolved. |  |
| K008 | Multiple days | Multiple days details<br>Multiple days quantity/scope<br>Multiple days owner/responsible person | Multiple days budget line(s) | Multiple days recommended support | Multiple days fallback review item | Flag if multiple days is relevant but not budgeted or resolved. |  |
| K009 | Courier/postage needed | Courier/postage needed details<br>Courier/postage needed quantity/scope<br>Courier/postage needed owner/responsible person | Courier/postage needed budget line(s) | Courier/postage needed recommended support | Courier/postage needed fallback review item | Flag if courier/postage needed is relevant but not budgeted or resolved. |  |


## L. Production-Specific Legal, Permissions & Compliance

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L001 | Public or paid release | Public or paid release details<br>Public or paid release quantity/scope<br>Public or paid release owner/responsible person | Public or paid release budget line(s) | Public or paid release recommended support | Public or paid release fallback review item | Flag if public or paid release is relevant but not budgeted or resolved. |  |
| L002 | Location filming | Location filming details<br>Location filming quantity/scope<br>Location filming owner/responsible person | Location filming budget line(s) | Location filming recommended support | Location filming fallback review item | Flag if location filming is relevant but not budgeted or resolved. |  |
| L003 | Brand/logo/trademark visible | Brand/logo/trademark visible details<br>Brand/logo/trademark visible quantity/scope<br>Brand/logo/trademark visible owner/responsible person | Brand/logo/trademark visible budget line(s) | Brand/logo/trademark visible recommended support | Brand/logo/trademark visible fallback review item | Flag if brand/logo/trademark visible is relevant but not budgeted or resolved. |  |
| L004 | Music used | Music used details<br>Music used quantity/scope<br>Music used owner/responsible person | Music used budget line(s) | Music used recommended support | Music used fallback review item | Flag if music used is relevant but not budgeted or resolved. |  |
| L005 | Archive footage/images used | Archive footage/images used details<br>Archive footage/images used quantity/scope<br>Archive footage/images used owner/responsible person | Archive footage/images used budget line(s) | Archive footage/images used recommended support | Archive footage/images used fallback review item | Flag if archive footage/images used is relevant but not budgeted or resolved. |  |
| L006 | Minors involved | Minors involved details<br>Minors involved quantity/scope<br>Minors involved owner/responsible person | Minors involved budget line(s) | Minors involved recommended support | Minors involved fallback review item | Flag if minors involved is relevant but not budgeted or resolved. |  |
| L007 | Drone/public/stunts/SFX | Drone/public/stunts/SFX details<br>Drone/public/stunts/SFX quantity/scope<br>Drone/public/stunts/SFX owner/responsible person | Drone/public/stunts/SFX budget line(s) | Drone/public/stunts/SFX recommended support | Drone/public/stunts/SFX fallback review item | Flag if drone/public/stunts/sfx is relevant but not budgeted or resolved. |  |
| L008 | Sponsor/client requirements | Sponsor/client requirements details<br>Sponsor/client requirements quantity/scope<br>Sponsor/client requirements owner/responsible person | Sponsor/client requirements budget line(s) | Sponsor/client requirements recommended support | Sponsor/client requirements fallback review item | Flag if sponsor/client requirements is relevant but not budgeted or resolved. |  |
| L009 | GDPR/personal data captured | GDPR/personal data captured details<br>GDPR/personal data captured quantity/scope<br>GDPR/personal data captured owner/responsible person | GDPR/personal data captured budget line(s) | GDPR/personal data captured recommended support | GDPR/personal data captured fallback review item | Flag if gdpr/personal data captured is relevant but not budgeted or resolved. |  |
| L010 | E&O likely required | E&O likely required details<br>E&O likely required quantity/scope<br>E&O likely required owner/responsible person | E&O likely required budget line(s) | E&O likely required recommended support | E&O likely required fallback review item | Flag if e&o likely required is relevant but not budgeted or resolved. |  |


## M. Media Management & Data Workflow

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M001 | Filming/recording produces media | Filming/recording produces media details<br>Filming/recording produces media quantity/scope<br>Filming/recording produces media owner/responsible person | Filming/recording produces media budget line(s) | Filming/recording produces media recommended support | Filming/recording produces media fallback review item | Flag if filming/recording produces media is relevant but not budgeted or resolved. |  |
| M002 | Multiple cameras | Multiple cameras details<br>Multiple cameras quantity/scope<br>Multiple cameras owner/responsible person | Multiple cameras budget line(s) | Multiple cameras recommended support | Multiple cameras fallback review item | Flag if multiple cameras is relevant but not budgeted or resolved. |  |
| M003 | Long runtime/high resolution | Long runtime/high resolution details<br>Long runtime/high resolution quantity/scope<br>Long runtime/high resolution owner/responsible person | Long runtime/high resolution budget line(s) | Long runtime/high resolution recommended support | Long runtime/high resolution fallback review item | Flag if long runtime/high resolution is relevant but not budgeted or resolved. |  |
| M004 | External audio | External audio details<br>External audio quantity/scope<br>External audio owner/responsible person | External audio budget line(s) | External audio recommended support | External audio fallback review item | Flag if external audio is relevant but not budgeted or resolved. |  |
| M005 | Remote editor | Remote editor details<br>Remote editor quantity/scope<br>Remote editor owner/responsible person | Remote editor budget line(s) | Remote editor recommended support | Remote editor fallback review item | Flag if remote editor is relevant but not budgeted or resolved. |  |
| M006 | Archive required | Archive required details<br>Archive required quantity/scope<br>Archive required owner/responsible person | Archive required budget line(s) | Archive required recommended support | Archive required fallback review item | Flag if archive required is relevant but not budgeted or resolved. |  |
| M007 | Sensitive/client footage | Sensitive/client footage details<br>Sensitive/client footage quantity/scope<br>Sensitive/client footage owner/responsible person | Sensitive/client footage budget line(s) | Sensitive/client footage recommended support | Sensitive/client footage fallback review item | Flag if sensitive/client footage is relevant but not budgeted or resolved. |  |


## N. Editing & Editorial Post-Production

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| N001 | Editing required | Editing required details<br>Editing required quantity/scope<br>Editing required owner/responsible person | Editing required budget line(s) | Editing required recommended support | Editing required fallback review item | Flag if editing required is relevant but not budgeted or resolved. |  |
| N002 | Simple assembly edit | Simple assembly edit details<br>Simple assembly edit quantity/scope<br>Simple assembly edit owner/responsible person | Simple assembly edit budget line(s) | Simple assembly edit recommended support | Simple assembly edit fallback review item | Flag if simple assembly edit is relevant but not budgeted or resolved. |  |
| N003 | Standard edit | Standard edit details<br>Standard edit quantity/scope<br>Standard edit owner/responsible person | Standard edit budget line(s) | Standard edit recommended support | Standard edit fallback review item | Flag if standard edit is relevant but not budgeted or resolved. |  |
| N004 | Multicam edit | Multicam edit details<br>Multicam edit quantity/scope<br>Multicam edit owner/responsible person | Multicam edit budget line(s) | Multicam edit recommended support | Multicam edit fallback review item | Flag if multicam edit is relevant but not budgeted or resolved. |  |
| N005 | High-polish creative edit | High-polish creative edit details<br>High-polish creative edit quantity/scope<br>High-polish creative edit owner/responsible person | High-polish creative edit budget line(s) | High-polish creative edit recommended support | High-polish creative edit fallback review item | Flag if high-polish creative edit is relevant but not budgeted or resolved. |  |
| N006 | Revision rounds required | Revision rounds required details<br>Revision rounds required quantity/scope<br>Revision rounds required owner/responsible person | Revision rounds required budget line(s) | Revision rounds required recommended support | Revision rounds required fallback review item | Flag if revision rounds required is relevant but not budgeted or resolved. |  |
| N007 | Trailer required | Trailer required details<br>Trailer required quantity/scope<br>Trailer required owner/responsible person | Trailer required budget line(s) | Trailer required recommended support | Trailer required fallback review item | Flag if trailer required is relevant but not budgeted or resolved. |  |
| N008 | Social cutdowns required | Social cutdowns required details<br>Social cutdowns required quantity/scope<br>Social cutdowns required owner/responsible person | Social cutdowns required budget line(s) | Social cutdowns required recommended support | Social cutdowns required fallback review item | Flag if social cutdowns required is relevant but not budgeted or resolved. |  |
| N009 | BTS edit required | BTS edit required details<br>BTS edit required quantity/scope<br>BTS edit required owner/responsible person | BTS edit required budget line(s) | BTS edit required recommended support | BTS edit required fallback review item | Flag if bts edit required is relevant but not budgeted or resolved. |  |
| N010 | Recap/previously-on required | Recap/previously-on required details<br>Recap/previously-on required quantity/scope<br>Recap/previously-on required owner/responsible person | Recap/previously-on required budget line(s) | Recap/previously-on required recommended support | Recap/previously-on required fallback review item | Flag if recap/previously-on required is relevant but not budgeted or resolved. |  |
| N011 | Edit producer needed | Edit producer needed details<br>Edit producer needed quantity/scope<br>Edit producer needed owner/responsible person | Edit producer needed budget line(s) | Edit producer needed recommended support | Edit producer needed fallback review item | Flag if edit producer needed is relevant but not budgeted or resolved. |  |


## O. Picture Finishing, Colour, Graphics & VFX

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| O001 | Colour correction/grading required | Colour correction/grading required details<br>Colour correction/grading required quantity/scope<br>Colour correction/grading required owner/responsible person | Colour correction/grading required budget line(s) | Colour correction/grading required recommended support | Colour correction/grading required fallback review item | Flag if colour correction/grading required is relevant but not budgeted or resolved. |  |
| O002 | Multiple cameras | Multiple cameras details<br>Multiple cameras quantity/scope<br>Multiple cameras owner/responsible person | Multiple cameras budget line(s) | Multiple cameras recommended support | Multiple cameras fallback review item | Flag if multiple cameras is relevant but not budgeted or resolved. |  |
| O003 | Public/polished release | Public/polished release details<br>Public/polished release quantity/scope<br>Public/polished release owner/responsible person | Public/polished release budget line(s) | Public/polished release recommended support | Public/polished release fallback review item | Flag if public/polished release is relevant but not budgeted or resolved. |  |
| O004 | Stabilisation/noise cleanup likely | Stabilisation/noise cleanup likely details<br>Stabilisation/noise cleanup likely quantity/scope<br>Stabilisation/noise cleanup likely owner/responsible person | Stabilisation/noise cleanup likely budget line(s) | Stabilisation/noise cleanup likely recommended support | Stabilisation/noise cleanup likely fallback review item | Flag if stabilisation/noise cleanup likely is relevant but not budgeted or resolved. |  |
| O005 | Original graphics selected | Original graphics selected details<br>Original graphics selected quantity/scope<br>Original graphics selected owner/responsible person | Original graphics selected budget line(s) | Original graphics selected recommended support | Original graphics selected fallback review item | Flag if original graphics selected is relevant but not budgeted or resolved. |  |
| O006 | Lower thirds/name cards needed | Lower thirds/name cards needed details<br>Lower thirds/name cards needed quantity/scope<br>Lower thirds/name cards needed owner/responsible person | Lower thirds/name cards needed budget line(s) | Lower thirds/name cards needed recommended support | Lower thirds/name cards needed fallback review item | Flag if lower thirds/name cards needed is relevant but not budgeted or resolved. |  |
| O007 | Maps/diagrams needed | Maps/diagrams needed details<br>Maps/diagrams needed quantity/scope<br>Maps/diagrams needed owner/responsible person | Maps/diagrams needed budget line(s) | Maps/diagrams needed recommended support | Maps/diagrams needed fallback review item | Flag if maps/diagrams needed is relevant but not budgeted or resolved. |  |
| O008 | Motion graphics required | Motion graphics required details<br>Motion graphics required quantity/scope<br>Motion graphics required owner/responsible person | Motion graphics required budget line(s) | Motion graphics required recommended support | Motion graphics required fallback review item | Flag if motion graphics required is relevant but not budgeted or resolved. |  |
| O009 | VFX required | VFX required details<br>VFX required quantity/scope<br>VFX required owner/responsible person | VFX required budget line(s) | VFX required recommended support | VFX required fallback review item | Flag if vfx required is relevant but not budgeted or resolved. |  |
| O010 | Green screen/keying required | Green screen/keying required details<br>Green screen/keying required quantity/scope<br>Green screen/keying required owner/responsible person | Green screen/keying required budget line(s) | Green screen/keying required recommended support | Green screen/keying required fallback review item | Flag if green screen/keying required is relevant but not budgeted or resolved. |  |
| O011 | Object/logo removal required | Object/logo removal required details<br>Object/logo removal required quantity/scope<br>Object/logo removal required owner/responsible person | Object/logo removal required budget line(s) | Object/logo removal required recommended support | Object/logo removal required fallback review item | Flag if object/logo removal required is relevant but not budgeted or resolved. |  |
| O012 | Screen replacement required | Screen replacement required details<br>Screen replacement required quantity/scope<br>Screen replacement required owner/responsible person | Screen replacement required budget line(s) | Screen replacement required recommended support | Screen replacement required fallback review item | Flag if screen replacement required is relevant but not budgeted or resolved. |  |
| O013 | Title sequence required | Title sequence required details<br>Title sequence required quantity/scope<br>Title sequence required owner/responsible person | Title sequence required budget line(s) | Title sequence required recommended support | Title sequence required fallback review item | Flag if title sequence required is relevant but not budgeted or resolved. |  |
| O014 | End credits required | End credits required details<br>End credits required quantity/scope<br>End credits required owner/responsible person | End credits required budget line(s) | End credits required recommended support | End credits required fallback review item | Flag if end credits required is relevant but not budgeted or resolved. |  |
| O015 | Thumbnail/poster required | Thumbnail/poster required details<br>Thumbnail/poster required quantity/scope<br>Thumbnail/poster required owner/responsible person | Thumbnail/poster required budget line(s) | Thumbnail/poster required recommended support | Thumbnail/poster required fallback review item | Flag if thumbnail/poster required is relevant but not budgeted or resolved. |  |


## P. Sound Post-Production, Music, Voiceover & Mixing

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P001 | Any dialogue recorded | Any dialogue recorded details<br>Any dialogue recorded quantity/scope<br>Any dialogue recorded owner/responsible person | Any dialogue recorded budget line(s) | Any dialogue recorded recommended support | Any dialogue recorded fallback review item | Flag if any dialogue recorded is relevant but not budgeted or resolved. |  |
| P002 | Multiple mics | Multiple mics details<br>Multiple mics quantity/scope<br>Multiple mics owner/responsible person | Multiple mics budget line(s) | Multiple mics recommended support | Multiple mics fallback review item | Flag if multiple mics is relevant but not budgeted or resolved. |  |
| P003 | Noisy location | Noisy location details<br>Noisy location quantity/scope<br>Noisy location owner/responsible person | Noisy location budget line(s) | Noisy location recommended support | Noisy location fallback review item | Flag if noisy location is relevant but not budgeted or resolved. |  |
| P004 | Sound design selected | Sound design selected details<br>Sound design selected quantity/scope<br>Sound design selected owner/responsible person | Sound design selected budget line(s) | Sound design selected recommended support | Sound design selected fallback review item | Flag if sound design selected is relevant but not budgeted or resolved. |  |
| P005 | Foley required | Foley required details<br>Foley required quantity/scope<br>Foley required owner/responsible person | Foley required budget line(s) | Foley required recommended support | Foley required fallback review item | Flag if foley required is relevant but not budgeted or resolved. |  |
| P006 | Music required | Music required details<br>Music required quantity/scope<br>Music required owner/responsible person | Music required budget line(s) | Music required recommended support | Music required fallback review item | Flag if music required is relevant but not budgeted or resolved. |  |
| P007 | Theme music required | Theme music required details<br>Theme music required quantity/scope<br>Theme music required owner/responsible person | Theme music required budget line(s) | Theme music required recommended support | Theme music required fallback review item | Flag if theme music required is relevant but not budgeted or resolved. |  |
| P008 | Trailer music required | Trailer music required details<br>Trailer music required quantity/scope<br>Trailer music required owner/responsible person | Trailer music required budget line(s) | Trailer music required recommended support | Trailer music required fallback review item | Flag if trailer music required is relevant but not budgeted or resolved. |  |
| P009 | Voiceover/narration required | Voiceover/narration required details<br>Voiceover/narration required quantity/scope<br>Voiceover/narration required owner/responsible person | Voiceover/narration required budget line(s) | Voiceover/narration required recommended support | Voiceover/narration required fallback review item | Flag if voiceover/narration required is relevant but not budgeted or resolved. |  |
| P010 | ADR/pickups required | ADR/pickups required details<br>ADR/pickups required quantity/scope<br>ADR/pickups required owner/responsible person | ADR/pickups required budget line(s) | ADR/pickups required recommended support | ADR/pickups required fallback review item | Flag if adr/pickups required is relevant but not budgeted or resolved. |  |
| P011 | Final mix required | Final mix required details<br>Final mix required quantity/scope<br>Final mix required owner/responsible person | Final mix required budget line(s) | Final mix required recommended support | Final mix required fallback review item | Flag if final mix required is relevant but not budgeted or resolved. |  |
| P012 | Audio stems required | Audio stems required details<br>Audio stems required quantity/scope<br>Audio stems required owner/responsible person | Audio stems required budget line(s) | Audio stems required recommended support | Audio stems required fallback review item | Flag if audio stems required is relevant but not budgeted or resolved. |  |
| P013 | Loudness compliance required | Loudness compliance required details<br>Loudness compliance required quantity/scope<br>Loudness compliance required owner/responsible person | Loudness compliance required budget line(s) | Loudness compliance required recommended support | Loudness compliance required fallback review item | Flag if loudness compliance required is relevant but not budgeted or resolved. |  |


## Q. Captions, Accessibility, QC & Deliverables

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q001 | Public release | Public release details<br>Public release quantity/scope<br>Public release owner/responsible person | Public release budget line(s) | Public release recommended support | Public release fallback review item | Flag if public release is relevant but not budgeted or resolved. |  |
| Q002 | Captions selected | Captions selected details<br>Captions selected quantity/scope<br>Captions selected owner/responsible person | Captions selected budget line(s) | Captions selected recommended support | Captions selected fallback review item | Flag if captions selected is relevant but not budgeted or resolved. |  |
| Q003 | Subtitles/translation required | Subtitles/translation required details<br>Subtitles/translation required quantity/scope<br>Subtitles/translation required owner/responsible person | Subtitles/translation required budget line(s) | Subtitles/translation required recommended support | Subtitles/translation required fallback review item | Flag if subtitles/translation required is relevant but not budgeted or resolved. |  |
| Q004 | Transcript required | Transcript required details<br>Transcript required quantity/scope<br>Transcript required owner/responsible person | Transcript required budget line(s) | Transcript required recommended support | Transcript required fallback review item | Flag if transcript required is relevant but not budgeted or resolved. |  |
| Q005 | Audio description required | Audio description required details<br>Audio description required quantity/scope<br>Audio description required owner/responsible person | Audio description required budget line(s) | Audio description required recommended support | Audio description required fallback review item | Flag if audio description required is relevant but not budgeted or resolved. |  |
| Q006 | QC required/public/broadcast | QC required/public/broadcast details<br>QC required/public/broadcast quantity/scope<br>QC required/public/broadcast owner/responsible person | QC required/public/broadcast budget line(s) | QC required/public/broadcast recommended support | QC required/public/broadcast fallback review item | Flag if qc required/public/broadcast is relevant but not budgeted or resolved. |  |
| Q007 | Flashing image risk | Flashing image risk details<br>Flashing image risk quantity/scope<br>Flashing image risk owner/responsible person | Flashing image risk budget line(s) | Flashing image risk recommended support | Flashing image risk fallback review item | Flag if flashing image risk is relevant but not budgeted or resolved. |  |
| Q008 | Master export required | Master export required details<br>Master export required quantity/scope<br>Master export required owner/responsible person | Master export required budget line(s) | Master export required recommended support | Master export required fallback review item | Flag if master export required is relevant but not budgeted or resolved. |  |
| Q009 | Multiple platform versions | Multiple platform versions details<br>Multiple platform versions quantity/scope<br>Multiple platform versions owner/responsible person | Multiple platform versions budget line(s) | Multiple platform versions recommended support | Multiple platform versions fallback review item | Flag if multiple platform versions is relevant but not budgeted or resolved. |  |
| Q010 | Audio-only version required | Audio-only version required details<br>Audio-only version required quantity/scope<br>Audio-only version required owner/responsible person | Audio-only version required budget line(s) | Audio-only version required recommended support | Audio-only version required fallback review item | Flag if audio-only version required is relevant but not budgeted or resolved. |  |
| Q011 | Patreon paid version + public version | Patreon paid version + public version details<br>Patreon paid version + public version quantity/scope<br>Patreon paid version + public version owner/responsible person | Patreon paid version + public version budget line(s) | Patreon paid version + public version recommended support | Patreon paid version + public version fallback review item | Flag if patreon paid version + public version is relevant but not budgeted or resolved. |  |
| Q012 | Archive copy required | Archive copy required details<br>Archive copy required quantity/scope<br>Archive copy required owner/responsible person | Archive copy required budget line(s) | Archive copy required recommended support | Archive copy required fallback review item | Flag if archive copy required is relevant but not budgeted or resolved. |  |
| Q013 | Backup copy required | Backup copy required details<br>Backup copy required quantity/scope<br>Backup copy required owner/responsible person | Backup copy required budget line(s) | Backup copy required recommended support | Backup copy required fallback review item | Flag if backup copy required is relevant but not budgeted or resolved. |  |
| Q014 | Metadata/descriptions required | Metadata/descriptions required details<br>Metadata/descriptions required quantity/scope<br>Metadata/descriptions required owner/responsible person | Metadata/descriptions required budget line(s) | Metadata/descriptions required recommended support | Metadata/descriptions required fallback review item | Flag if metadata/descriptions required is relevant but not budgeted or resolved. |  |


## R. Marketing, Publicity & Distribution Outputs

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R001 | Trailer requested | Trailer requested details<br>Trailer requested quantity/scope<br>Trailer requested owner/responsible person | Trailer requested budget line(s) | Trailer requested recommended support | Trailer requested fallback review item | Flag if trailer requested is relevant but not budgeted or resolved. |  |
| R002 | Teaser requested | Teaser requested details<br>Teaser requested quantity/scope<br>Teaser requested owner/responsible person | Teaser requested budget line(s) | Teaser requested recommended support | Teaser requested fallback review item | Flag if teaser requested is relevant but not budgeted or resolved. |  |
| R003 | Social clips requested | Social clips requested details<br>Social clips requested quantity/scope<br>Social clips requested owner/responsible person | Social clips requested budget line(s) | Social clips requested recommended support | Social clips requested fallback review item | Flag if social clips requested is relevant but not budgeted or resolved. |  |
| R004 | Growth strategy | Growth strategy details<br>Growth strategy quantity/scope<br>Growth strategy owner/responsible person | Growth strategy budget line(s) | Growth strategy recommended support | Growth strategy fallback review item | Flag if growth strategy is relevant but not budgeted or resolved. |  |
| R005 | Monetisation strategy | Monetisation strategy details<br>Monetisation strategy quantity/scope<br>Monetisation strategy owner/responsible person | Monetisation strategy budget line(s) | Monetisation strategy recommended support | Monetisation strategy fallback review item | Flag if monetisation strategy is relevant but not budgeted or resolved. |  |
| R006 | Press stills/poster required | Press stills/poster required details<br>Press stills/poster required quantity/scope<br>Press stills/poster required owner/responsible person | Press stills/poster required budget line(s) | Press stills/poster required recommended support | Press stills/poster required fallback review item | Flag if press stills/poster required is relevant but not budgeted or resolved. |  |
| R007 | Launch campaign required | Launch campaign required details<br>Launch campaign required quantity/scope<br>Launch campaign required owner/responsible person | Launch campaign required budget line(s) | Launch campaign required recommended support | Launch campaign required fallback review item | Flag if launch campaign required is relevant but not budgeted or resolved. |  |
| R008 | Website upload/landing page required | Website upload/landing page required details<br>Website upload/landing page required quantity/scope<br>Website upload/landing page required owner/responsible person | Website upload/landing page required budget line(s) | Website upload/landing page required recommended support | Website upload/landing page required fallback review item | Flag if website upload/landing page required is relevant but not budgeted or resolved. |  |
| R009 | Festival/submission required | Festival/submission required details<br>Festival/submission required quantity/scope<br>Festival/submission required owner/responsible person | Festival/submission required budget line(s) | Festival/submission required recommended support | Festival/submission required fallback review item | Flag if festival/submission required is relevant but not budgeted or resolved. |  |
| R010 | Distributor/platform delivery required | Distributor/platform delivery required details<br>Distributor/platform delivery required quantity/scope<br>Distributor/platform delivery required owner/responsible person | Distributor/platform delivery required budget line(s) | Distributor/platform delivery required recommended support | Distributor/platform delivery required fallback review item | Flag if distributor/platform delivery required is relevant but not budgeted or resolved. |  |
| R011 | Merchandise/promotional tie-in | Merchandise/promotional tie-in details<br>Merchandise/promotional tie-in quantity/scope<br>Merchandise/promotional tie-in owner/responsible person | Merchandise/promotional tie-in budget line(s) | Merchandise/promotional tie-in recommended support | Merchandise/promotional tie-in fallback review item | Flag if merchandise/promotional tie-in is relevant but not budgeted or resolved. |  |


## S. Insurance, Safety & Risk Costs

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S001 | External location/public shoot | External location/public shoot details<br>External location/public shoot quantity/scope<br>External location/public shoot owner/responsible person | External location/public shoot budget line(s) | External location/public shoot recommended support | External location/public shoot fallback review item | Flag if external location/public shoot is relevant but not budgeted or resolved. |  |
| S002 | Hired equipment | Hired equipment details<br>Hired equipment quantity/scope<br>Hired equipment owner/responsible person | Hired equipment budget line(s) | Hired equipment recommended support | Hired equipment fallback review item | Flag if hired equipment is relevant but not budgeted or resolved. |  |
| S003 | Vehicles/picture vehicles | Vehicles/picture vehicles details<br>Vehicles/picture vehicles quantity/scope<br>Vehicles/picture vehicles owner/responsible person | Vehicles/picture vehicles budget line(s) | Vehicles/picture vehicles recommended support | Vehicles/picture vehicles fallback review item | Flag if vehicles/picture vehicles is relevant but not budgeted or resolved. |  |
| S004 | Stunts/SFX/animals/minors | Stunts/SFX/animals/minors details<br>Stunts/SFX/animals/minors quantity/scope<br>Stunts/SFX/animals/minors owner/responsible person | Stunts/SFX/animals/minors budget line(s) | Stunts/SFX/animals/minors recommended support | Stunts/SFX/animals/minors fallback review item | Flag if stunts/sfx/animals/minors is relevant but not budgeted or resolved. |  |
| S005 | Weather-dependent shoot | Weather-dependent shoot details<br>Weather-dependent shoot quantity/scope<br>Weather-dependent shoot owner/responsible person | Weather-dependent shoot budget line(s) | Weather-dependent shoot recommended support | Weather-dependent shoot fallback review item | Flag if weather-dependent shoot is relevant but not budgeted or resolved. |  |
| S006 | Expensive production day | Expensive production day details<br>Expensive production day quantity/scope<br>Expensive production day owner/responsible person | Expensive production day budget line(s) | Expensive production day recommended support | Expensive production day fallback review item | Flag if expensive production day is relevant but not budgeted or resolved. |  |


## T. Finance Logic, VAT, Contingency & Budget Totals

| ID | Trigger | Must Ask | Must Budget | Recommend | Safety Review | Risk Flags | Admin Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T001 | Any paid supplier | Any paid supplier details<br>Any paid supplier quantity/scope<br>Any paid supplier owner/responsible person | Any paid supplier budget line(s) | Any paid supplier recommended support | Any paid supplier fallback review item | Flag if any paid supplier is relevant but not budgeted or resolved. |  |
| T002 | Day-rate role | Day-rate role details<br>Day-rate role quantity/scope<br>Day-rate role owner/responsible person | Day-rate role budget line(s) | Day-rate role recommended support | Day-rate role fallback review item | Flag if day-rate role is relevant but not budgeted or resolved. |  |
| T003 | Hourly-rate role | Hourly-rate role details<br>Hourly-rate role quantity/scope<br>Hourly-rate role owner/responsible person | Hourly-rate role budget line(s) | Hourly-rate role recommended support | Hourly-rate role fallback review item | Flag if hourly-rate role is relevant but not budgeted or resolved. |  |
| T004 | Per-episode item | Per-episode item details<br>Per-episode item quantity/scope<br>Per-episode item owner/responsible person | Per-episode item budget line(s) | Per-episode item recommended support | Per-episode item fallback review item | Flag if per-episode item is relevant but not budgeted or resolved. |  |
| T005 | Per-deliverable item | Per-deliverable item details<br>Per-deliverable item quantity/scope<br>Per-deliverable item owner/responsible person | Per-deliverable item budget line(s) | Per-deliverable item recommended support | Per-deliverable item fallback review item | Flag if per-deliverable item is relevant but not budgeted or resolved. |  |
| T006 | Mileage | Mileage details<br>Mileage quantity/scope<br>Mileage owner/responsible person | Mileage budget line(s) | Mileage recommended support | Mileage fallback review item | Flag if mileage is relevant but not budgeted or resolved. |  |
| T007 | Contingency | Contingency details<br>Contingency quantity/scope<br>Contingency owner/responsible person | Contingency budget line(s) | Contingency recommended support | Contingency fallback review item | Flag if contingency is relevant but not budgeted or resolved. |  |
| T008 | Admin price update | Admin price update details<br>Admin price update quantity/scope<br>Admin price update owner/responsible person | Admin price update budget line(s) | Admin price update recommended support | Admin price update fallback review item | Flag if admin price update is relevant but not budgeted or resolved. |  |
| T009 | Production approved | Production approved details<br>Production approved quantity/scope<br>Production approved owner/responsible person | Production approved budget line(s) | Production approved recommended support | Production approved fallback review item | Flag if production approved is relevant but not budgeted or resolved. |  |
| T010 | Production actuals later added | Production actuals later added details<br>Production actuals later added quantity/scope<br>Production actuals later added owner/responsible person | Production actuals later added budget line(s) | Production actuals later added recommended support | Production actuals later added fallback review item | Flag if production actuals later added is relevant but not budgeted or resolved. |  |



---

# FILE: SAFETY_REVIEW_SPEC.md

# Safety-Net Review

Every skipped/unasked item must be shown at the end. Each item supports Add to Plan / Confirm Not Required / Mark Unsure / View Explanation.


## Pre-Production

| Item | Required Actions |
| --- | --- |
| Concept development | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Research | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Scriptwriting | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Script editing | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Storyboarding | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Shot list | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Casting/contributor booking | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Location scouting | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Location permissions | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Risk assessment | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Rehearsals | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Test filming | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Rights clearance | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Pitch deck/sizzle | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Production

| Item | Required Actions |
| --- | --- |
| Director | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Producer/production lead | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Production manager/coordinator | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Camera operator | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Additional camera operators | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Sound recordist | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Boom operator | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Gaffer/lighting operator | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Lighting assistant/spark | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Vision mixer | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Runner/production assistant | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Data wrangler | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Photographer/BTS | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Livestream technician | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Props | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Set dressing | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Costume/wardrobe | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Hair/makeup | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| SFX/stunts/safety | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Location costs | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Travel | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Accommodation | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Catering | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Equipment transport | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Post-Production

| Item | Required Actions |
| --- | --- |
| Footage ingest | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Backup/storage | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Proxy creation | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Syncing | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Assistant editor | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Editor | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Revision rounds | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Colour correction | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Colour grade | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Visual cleanup | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Graphics | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Motion graphics | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| VFX | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Dialogue edit | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Audio cleanup | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Sound design | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Foley | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Music | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Music licence | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Voiceover/ADR | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Final mix | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Loudness check | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Captions/subtitles | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Transcript | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| QC | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Archive | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Deliverables

| Item | Required Actions |
| --- | --- |
| Full master export | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Platform-specific master | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Trailer | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Teaser | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Social clips | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Thumbnail | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Poster/press image | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Captions file | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Audio-only version | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Clean/no-text version | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Stems | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Project archive | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Backup copy | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Metadata/descriptions | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Equipment

| Item | Required Actions |
| --- | --- |
| Camera bodies | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Lenses | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Tripods/support | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Microphones | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Audio recorder | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Lighting kit | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Vision mixer | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Monitors | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Batteries | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Media cards | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Backup drives | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Streaming equipment | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Teleprompter | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Drone/specialist equipment | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Legal/Permissions

| Item | Required Actions |
| --- | --- |
| Contributor releases | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Location releases | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Music licence | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Archive clearance | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Brand/logo clearance | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Drone/public filming permits | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Minors/animals permissions | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| GDPR/data consent | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |


## Risk/Contingency

| Item | Required Actions |
| --- | --- |
| Role overload | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Schedule risk | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Weather risk | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| No backup capture | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| No data backup | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| No contingency | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Locked rate differences | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |
| Admin equipment reconciliation pending | Add to Plan / Confirm Not Required / Mark Unsure / View Explanation |



---

# FILE: EQUIPMENT_RECONCILIATION_SPEC.md

# Equipment Requirement & Admin Reconciliation

The production request initially assumes nothing is owned. Admin later reconciles requirements against Planuf resources, contributor-supplied items, hire, purchase, or company investment.

## Totals

| ID | Meaning |
| --- | --- |
| fullProductionRequirementValue | What the production would cost if everything had to be sourced from scratch. |
| planufSuppliedValue | Value of equipment/resources Planuf can supply without charging the production. |
| companyInvestmentRequest | Items Planuf may choose to purchase centrally for future reuse. |
| productionBudgetRequest | Actual amount requested from this specific production after admin reconciliation. |
| contingency | Safety margin applied to selected categories or whole budget. |
| finalRequestedBudget | Final production funding request presented to directors. |

## Reconciliation Statuses

| Status | Cash Budget Effect | Value Effect |
| --- | --- | --- |
| owned_by_planuf | remove from production budget | add to Planuf Supplied Value |
| supplied_by_contributor | remove or reduce cost | track as contributor supplied |
| hire_required | include hire cost in production budget | do not add purchase cost |
| purchase_required | include purchase cost unless moved to company investment | add to full requirement value |
| company_investment_request | exclude from production request but flag for company approval | add to Company Investment Request |
| production_budget_required | include in production budget | add to Production Budget Request |
| not_approved | remove from plan | track removed item |
| alternative_supplied | replace with alternative item cost | record substitution |

## Price Locking

| Production Status | Rule |
| --- | --- |
| draft | may update when admin rate card changes |
| in_review | may update or show updated-rate prompt |
| approved | must preserve locked budget snapshot unless admin manually refreshes |
| greenlit | must preserve locked budget snapshot unless admin manually refreshes |
| in_production | must preserve locked budget snapshot unless admin manually refreshes |
| in_post | must preserve locked budget snapshot unless admin manually refreshes |
| completed | never auto-update historical budget |
| archived | never auto-update historical budget |



---

# FILE: SCENARIO_TESTS_SPEC.md

# Locked Scenario Tests

Codex must implement these scenario tests and expose results in `/dev/validation`.

| ID | Scenario | Input Answers | Expected Triggered Sets | Expected Budget Includes | Expected Risks | Expected Admin Behaviour |
| --- | --- | --- | --- | --- | --- | --- |
| SCN001 | Single-camera simple internal video | {"productionFormat": "Studio video episode", "mainReleaseChannel": "Other / unsure", "involvesFilming": "yes", "cameraSetup": "Single camera", "audioSetup": "Single microphone", "lightingSetup": "Basic fixed lighting", "editingLevel": "Simple assembly edit"} | AQS-FILMING<br>AQS-CAMERA<br>AQS-AUDIO<br>AQS-LIGHTING<br>AQS-MEDIA<br>AQS-EDIT<br>AQS-DELIVERABLES |  | role overload if one person assigned camera/audio/lighting |  |
| SCN002 | Public YouTube episode with presenters | {"productionFormat": "Studio video episode", "mainReleaseChannel": "YouTube — free public release", "marketingClipStrategy": "Growth strategy — use clips from free YouTube content to drive viewers/subscribers", "hasOnCameraPeople": "yes", "involvesFilming": "yes"} | AQS-PEOPLE<br>AQS-FILMING<br>AQS-MARKETING<br>AQS-DELIVERABLES | captions<br>thumbnail<br>releaseForms<br>audioCleanup<br>socialCutdowns | flag if no caption plan<br>flag if no thumbnail plan<br>flag if no releases |  |
| SCN003 | Patreon paid episode with teaser conversion clips | {"mainReleaseChannel": "Patreon — paid/exclusive release", "marketingClipStrategy": "Monetisation strategy — use teaser clips from paid Patreon content to convert people to Patreon", "requiredOutputVersions": ["Patreon version", "Teaser", "Social clips", "Thumbnail"]} | AQS-MARKETING<br>AQS-DELIVERABLES | patreonMaster<br>teaserClips<br>patreonCTA<br>thumbnail | flag if teaser lacks CTA<br>flag if paid content value is undefined |  |
| SCN004 | Multi-camera studio shoot | {"productionFormat": "Studio video episode", "cameraSetup": "Three or more cameras", "audioSetup": "Multiple microphones", "lightingSetup": "Studio lighting setup", "involvesFilming": "yes"} | AQS-CAMERA<br>AQS-AUDIO<br>AQS-LIGHTING<br>AQS-MEDIA<br>AQS-EQUIPMENT-ADMIN | cameraOperators<br>mediaStorage<br>syncing<br>lightingKit<br>soundRecordist | role overload checks<br>no data workflow risk |  |
| SCN005 | Scripted sketch with characters | {"productionFormat": "Sketch/comedy video", "needsScriptOrOutline": "yes", "hasOnCameraPeople": "yes", "needsOriginalVisualAssets": "yes", "needsMusicVoiceoverSound": "yes"} | AQS-SCRIPT<br>AQS-PEOPLE<br>AQS-PROPS-COSTUME<br>AQS-PICTURE<br>AQS-SOUND | script<br>cast<br>rehearsals<br>props<br>costume<br>makeup<br>soundDesign<br>graphics | flag if scripted content has no pre-production |  |
| SCN006 | Documentary/interview | {"productionFormat": "Documentary/interview", "needsResearchRightsFactCheck": "yes", "hasOnCameraPeople": "yes", "mainReleaseChannel": "YouTube — free public release"} | AQS-RESEARCH<br>AQS-PEOPLE<br>AQS-AUDIO<br>AQS-DELIVERABLES | research<br>contributorReleases<br>archiveClearanceIfUsed<br>transcript<br>captions | flag if contributors have no releases<br>flag if archive assumed free |  |
| SCN007 | Live event recording | {"productionFormat": "Live event recording", "cameraSetup": "Live-switched multicam", "audioSetup": "Live mixed audio", "involvesFilming": "yes"} | AQS-LIVE-SWITCH<br>AQS-CAMERA<br>AQS-AUDIO<br>AQS-MEDIA<br>AQS-LOCATIONS | visionMixer<br>liveAudio<br>backupCapture<br>storage<br>crew<br>travel<br>permissions | high risk if no backup audio/video capture |  |
| SCN008 | Post-only edit with no new filming | {"involvesFilming": "no", "editingLevel": "High-polish creative edit", "needsGraphicsVfxMotion": "yes", "needsMusicVoiceoverSound": "yes", "mainReleaseChannel": "YouTube — free public release"} | AQS-EDIT<br>AQS-PICTURE<br>AQS-SOUND<br>AQS-DELIVERABLES | sourceFootageRights<br>editor<br>music<br>graphics<br>captions<br>deliverables |  |  |
| SCN009 | Project requiring new equipment | {"involvesFilming": "yes", "cameraSetup": "Three or more cameras", "audioSetup": "Radio/lavalier microphones", "lightingSetup": "Controlled lighting setup"} | AQS-EQUIPMENT-ADMIN | fullProductionRequirementValue<br>cameraBodies<br>mics<br>lightingKit |  | owned_by_planuf reduces production budget<br>purchase_required remains in production budget unless moved to company investment |
| SCN010 | Approved production after price update | {"productionStatus": "approved", "rateCardUpdated": true} |  |  |  | locked costs preserved<br>admin sees rate difference<br>no automatic overwrite |



---

# FILE: AUDIT_REPORT.md

# Stage 2 Pack Audit Report

Generated: 2026-05-25

## Known Previous Problems Corrected

| Previous Problem | Correction |
|---|---|
| Full/short series treated as production types | Scale is derived from episode/installment count. |
| YouTube/Patreon treated as production types | They are release channels. |
| Social platforms treated loosely | They are marketing/cutdown channels. |
| Codex asked to invent matrix | Matrix is supplied as locked Markdown and JSON. |
| Prompt sounded like “don't code” | Prompt now tells Codex to code the app while preserving locked business rules. |
| Weak procedural assets passed visually | Visual quality audit is required and must be honest. |

## Contradiction Check
Forbidden outdated matrix patterns checked:
- Production Type = Full series
- Production Type = Pilot episode
- YouTube episode
- Patreon/paid-content episode
- Release Type = Public
- Release Type = Paid/member content

Result: PASS — none of these outdated patterns appear in validationMatrix.locked.json.

## Coverage Check
Matrix categories:
- A. Production Identity, Format & Scale
- B. Development & Pre-Production
- C. Cast, Talent, Contributors & On-Camera People
- D. Production Crew & On-Set Roles
- E. Role Overload Validation
- F. Equipment Requirement & Admin Reconciliation
- G. Locations, Studios & Practical Logistics
- H. Art Department, Props & Set Dressing
- I. Costume, Wardrobe, Hair & Makeup
- J. Stunts, Action, Safety & Special Physical Effects
- K. Travel, Accommodation, Catering & Unit Logistics
- L. Production-Specific Legal, Permissions & Compliance
- M. Media Management & Data Workflow
- N. Editing & Editorial Post-Production
- O. Picture Finishing, Colour, Graphics & VFX
- P. Sound Post-Production, Music, Voiceover & Mixing
- Q. Captions, Accessibility, QC & Deliverables
- R. Marketing, Publicity & Distribution Outputs
- S. Insurance, Safety & Risk Costs
- T. Finance Logic, VAT, Contingency & Budget Totals

Total validation rules supplied: **208**

Adaptive question sets supplied: **17**

Scenario tests supplied: **10**

Safety review groups supplied: **7**



---

# FILE: CODEX_STAGE_2_PROMPT.md

# Codex Stage 2 Prompt

You are continuing the Planuf Productions Budget Planner project.

This is Stage 2: build the functional app prototype from the supplied locked implementation pack.

## Read these first
- PLANUF_PRODUCT_SPEC.md
- ROUND_ONE_INTAKE_SPEC.md
- LOCKED_VALIDATION_MATRIX.md
- ADAPTIVE_RULES_SPEC.md
- SAFETY_REVIEW_SPEC.md
- EQUIPMENT_RECONCILIATION_SPEC.md
- SCENARIO_TESTS_SPEC.md
- AUDIT_REPORT.md
- all files in /source_data/

## Important correction
Do not interpret this as “do not code”. You must code the app.

You may choose the best TypeScript/React architecture, but the business rules are locked. Do not simplify, merge, rename, remove, or reinterpret any supplied rule, question, safety item, equipment reconciliation status, or scenario test.

## Build goal
Build a working PWA-ready prototype with Planuf dashboard, Production Budget Planner, mandatory Round 1 intake, adaptive Round 2, data-driven validation matrix, budget engine, equipment reconciliation, role overload engine, safety review, summary/detail budget views, admin rate/equipment/supplier prototypes, localStorage persistence, exports, and /dev/validation scenario test results.

## Visual rules remain absolute
No SVG. No inline SVG. No data:image/svg+xml. No icon fonts. No icon libraries. No emoji UI icons. No default browser controls as visible final UI. No plain CSS UI as final visual design. Every visible UI-related element must use proper raster assets.

The previous Stage 1 procedural asset pack is not automatically accepted. If it looks like empty bevel placeholders, create /docs/visual-quality-audit.md and honestly mark those assets as below quality.

## Required routes
/, /budget, /budget/new, /budget/intake/:sectionId, /budget/adaptive/:sectionId, /budget/safety-review, /budget/summary, /budget/detail, /admin, /admin/rates, /admin/equipment, /admin/suppliers, /dev/assets-preview, /dev/validation.

## Required source files
Create/update /src/data/roundOneQuestions.ts, adaptiveQuestionSets.ts, validationMatrix.ts, budgetCatalogue.ts, equipmentCatalogue.ts, defaultRates.ts, helpText.ts, safetyReviewItems.ts, testScenarios.ts.

## Required engines
Create/update /src/engine/questionEngine.ts, budgetEngine.ts, validationEngine.ts, equipmentReconciliationEngine.ts, roleOverloadEngine.ts, exportEngine.ts, persistenceEngine.ts.

## Mandatory workflow
Create production -> complete Round 1 -> derive scale from episode count -> generate Round 2 -> answer/decline/mark unsure -> generate budget -> run role overload checks -> safety review -> reconcile equipment/rates -> summary/detail -> lock/approve -> export.

## Button wording
Do not use “Save and Continue”. Use “Continue to [Next Section Name]”, “Build Detailed Budget Plan”, “Continue to Safety Review”, “Continue to Production Summary”. Progress autosaves.

## Equipment logic
The request initially assumes nothing is owned. Calculate Full Production Requirement Value, Planuf Supplied Value, Company Investment Request, Production Budget Request, Contingency, Final Requested Budget. Use statuses exactly as EQUIPMENT_RECONCILIATION_SPEC.md defines them.

## Export validation
Block final export unless identity, release plan, Round 1, triggered Round 2, skipped review, equipment reconciliation status, role overload checks, rights/public-paid checks, post-production consideration, contingency, and totals are complete.

## Scenario tests
Implement SCENARIO_TESTS_SPEC.md. Show pass/fail results in /dev/validation.

## Do not do
Do not mention Roll Britannia. Do not treat YouTube/Patreon as production formats. Do not ask full series as a production-type option. Do not auto-update locked approved/greenlit/completed budgets. Do not silently discard skipped cost areas. Do not turn the validation matrix into prose only. Do not use SVG/icon libraries/default visible UI controls.

## Final response from Codex must include
Functionality built, routes/pages, question engine, validation matrix implementation, budget engine, equipment reconciliation, safety review, role overload warnings, local run instructions, validation script instructions, scenario test results, visual quality audit status, no-SVG confirmation, known limitations.
