export const underwriting = {
  workflow: `flowchart TB
    subgraph intake["01 · Assessment access"]
      A["Open assessment by ID"] --> B{"Signed in?"}
      B -->|Yes| C["Check user rate limit and role scope"]
      B -->|No| D["Check ID rate limit and public visibility"]
      C & D --> E{"Record accessible?"}
      E -->|No| F["Stop · 429 rate limit or 404 missing record"]
      E -->|Yes| G["Set MongoDB status to processing"]
    end
    subgraph model["02 · Policy scoring"]
      G --> H["Send policy type and applicant data to FastAPI"]
      H --> I{"Valid request and model available?"}
      I -->|Yes| J["Build feature vector and run policy model"]
      J --> K{"Prediction returned?"}
      I -->|No| L["Mark assessment as error · return 502"]
      K -->|No| L
      K -->|Yes| M["Collect score, confidence, premium and recommendation"]
      M --> N{"Adverse action reasons?"}
      N -->|Yes| O["Retrieve supporting regulatory citations"]
      O --> P["Return structured model output"]
      N -->|No| P
    end
    subgraph narrative["03 · Explanation only"]
      P --> Q["Search policy guidance using decision and main factors"]
      Q --> R["Add available excerpts to the explanation prompt"]
      R --> S{"Groq request succeeded?"}
      S -->|Yes| T["Use generated explanation"]
      S -->|No| U["Compose text from model factors and adverse reasons"]
      U & T --> V["Save original scores, model version and explanation · completed"]
    end
    subgraph review["04 · Human review"]
      V --> W{"Underwriter or admin?"}
      W -->|No| X["No authority to record a decision"]
      W -->|Yes| Y["Accept, reject, modify premium or request information"]
      Y --> Z{"Valid action and justification?"}
      Z -->|No| Y
      Z -->|Yes| AA["Save decision and status · email applicant if address exists"]
    end
    class B,E,I,K,N,S,W,Z gate
    class F,L,X stop
    class AA,V success`,
  architecture: `flowchart TB
    subgraph ui["Next.js · client"]
      A["PolicySelector and application steps"] --> B["DocumentUploader"]
      C["AssessmentSummary"] --> D["Underwriter action confirmation"]
    end
    subgraph api["Next.js · server routes"]
      B --> E["Assessment routes"]
      E --> F["Analyze by assessment ID"]
      G["NextAuth session and role checks"] -.-> F
      G -.-> H["Action route"]
      D --> H
      H -->|Decision notice| I["Email route"]
    end
    subgraph persistence["MongoDB · Mongoose"]
      E --> J[("Applicant and policy inputs")]
      J --> F
      F --> K[("Analysis, factors and model version")]
      K --> C
      H --> L[("Review status and justification")]
    end
    subgraph scoring["FastAPI · scoring boundary"]
      F -->|POST /api/ml/score| M["Pydantic request validation"]
      M --> N["Feature extraction"]
      N --> O["Policy predictor"]
      P["Model registry and cache"] --> O
      O --> Q["Premium and recommendation"]
      Q --> R["Structured risk result"]
      R -->|Decision and factors| S["Explanation assembly"]
    end
    subgraph context["Regulatory context and language"]
      R -->|Adverse reasons| T["Regulatory retriever"]
      T --> U[("Knowledge base")]
      U -->|Relevant passages| S
      S --> V["Groq · narrative only"]
      S --> W["Local fallback text"]
    end
    V & W --> K
    class O,R,K success`,
  sequence: `sequenceDiagram
    autonumber
    participant UI as Next.js client
    participant API as Assessment API
    participant DB as MongoDB
    participant ML as FastAPI scorer
    participant KB as Policy retrieval
    participant AI as Groq
    UI->>API: Analyze assessment ID
    API->>API: Check session, rate limit and visibility
    API->>DB: Find scoped assessment
    DB-->>API: Applicant and policy data
    alt Missing or inaccessible
      API-->>UI: 404 · stop
    else Assessment available
      API->>DB: Set processing status
      API->>ML: POST /api/ml/score
      ML->>ML: Validate policy and applicant, select model
      alt Scoring fails
        ML-->>API: Error response
        API->>DB: Mark error
        API-->>UI: 502 · analysis unavailable
      else Prediction available
        opt Adverse reasons present
          ML->>KB: Retrieve citations
          KB-->>ML: Relevant references
        end
        ML-->>API: Score, decision, premium, factors and version
        API->>KB: Search by policy and top factors
        KB-->>API: Available context
        API->>AI: Explain existing recommendation
        alt Generation succeeds
          AI-->>API: Explanation text
        else Generation fails
          API->>API: Format factors and reasons locally
        end
        API->>DB: Save completed analysis
        API-->>UI: Return assessment summary
        opt Authorized review
          UI->>API: Submit action and justification
          API->>API: Validate role, action and reason
          API->>DB: Update decision status
          API-->>UI: Confirm recorded action
        end
      end
    end`
};
