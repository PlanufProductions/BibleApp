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
