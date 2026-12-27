const demo = {
  "people": [
    {
      "id": "P01",
      "focus": "Pipelines",
      "text": "Maintained Python and SQL ingestion jobs in Airflow. Added row count checks and alerts for late delivery."
    },
    {
      "id": "P02",
      "focus": "Warehouse",
      "text": "Built data pipelines for analytics, orchestrated batch workflows and published validated datasets on AWS. Used SQL for warehouse transformations."
    },
    {
      "id": "P03",
      "focus": "Cloud ops",
      "text": "Deployed services with Docker on AWS. Used Python for log analysis and SQL for incident reports."
    },
    {
      "id": "P04",
      "focus": "Search",
      "text": "Built a document retrieval service with Transformers and Python. Evaluated query relevance with synthetic questions."
    },
    {
      "id": "P05",
      "focus": "API systems",
      "text": "Created REST endpoints with FastAPI and Python. Deployed Docker containers and monitored request latency."
    },
    {
      "id": "P06",
      "focus": "Language models",
      "text": "Used PyTorch to tune Transformers for question answering. Served the model behind a FastAPI endpoint."
    },
    {
      "id": "P07",
      "focus": "Training",
      "text": "Trained image classifiers in PyTorch and Python. Logged experiments in MLflow and reviewed calibration."
    },
    {
      "id": "P08",
      "focus": "Model delivery",
      "text": "Automated reproducible model deployment with Docker and MLflow. Added rollback tests for PyTorch releases."
    },
    {
      "id": "P09",
      "focus": "Forecasting",
      "text": "Built Python demand forecasts with scikit-learn. Queried historical events in SQL to test drift."
    },
    {
      "id": "P10",
      "focus": "Experiments",
      "text": "Analyzed randomized experiments and presented conversion trends in Tableau. Built cohorts in SQL."
    },
    {
      "id": "P11",
      "focus": "Analytics",
      "text": "Maintained Tableau dashboards. Used Python to validate metrics against spreadsheet exports."
    },
    {
      "id": "P12",
      "focus": "Frontend",
      "text": "Built accessible React components in TypeScript. Added keyboard navigation and browser tests."
    },
    {
      "id": "P13",
      "focus": "Full stack",
      "text": "Connected React applications to Node.js services and PostgreSQL storage. Implemented pagination and error handling."
    },
    {
      "id": "P14",
      "focus": "Backend",
      "text": "Developed TypeScript services with Node.js and Postgres. Added SQL migration tests."
    },
    {
      "id": "P15",
      "focus": "Platform",
      "text": "Containerized Python and TypeScript build tools with Docker and maintained scheduled Airflow jobs."
    }
  ],
  "roles": [
    {
      "name": "Data Engineer",
      "job": "Build data pipelines in Python and SQL, orchestrate batch workflows with Airflow and publish reliable datasets on AWS.",
      "terms": [
        "Python",
        "SQL",
        "Airflow",
        "AWS"
      ],
      "scores": {
        "P01": {
          "skills": 0.9285714,
          "meaning": 0.6446477,
          "found": [
            "Python",
            "SQL",
            "Airflow"
          ]
        },
        "P03": {
          "skills": 0.7857143,
          "meaning": 0.59165,
          "found": [
            "Python",
            "SQL",
            "AWS"
          ]
        },
        "P02": {
          "skills": 0.4285714,
          "meaning": 0.7945813,
          "found": [
            "SQL",
            "AWS"
          ]
        },
        "P15": {
          "skills": 0.5714286,
          "meaning": 0.5852563,
          "found": [
            "Python",
            "Airflow"
          ]
        },
        "P09": {
          "skills": 0.7142857,
          "meaning": 0.312452,
          "found": [
            "Python",
            "SQL"
          ]
        },
        "P11": {
          "skills": 0.3571429,
          "meaning": 0.4032886,
          "found": [
            "Python"
          ]
        },
        "P05": {
          "skills": 0.3571429,
          "meaning": 0.32141,
          "found": [
            "Python"
          ]
        },
        "P14": {
          "skills": 0.3571429,
          "meaning": 0.2984485,
          "found": [
            "SQL"
          ]
        },
        "P10": {
          "skills": 0.3571429,
          "meaning": 0.268279,
          "found": [
            "SQL"
          ]
        },
        "P04": {
          "skills": 0.3571429,
          "meaning": 0.2630187,
          "found": [
            "Python"
          ]
        },
        "P07": {
          "skills": 0.3571429,
          "meaning": 0.183594,
          "found": [
            "Python"
          ]
        },
        "P08": {
          "skills": 0.0,
          "meaning": 0.4053456,
          "found": []
        },
        "P13": {
          "skills": 0.0,
          "meaning": 0.2305023,
          "found": []
        },
        "P06": {
          "skills": 0.0,
          "meaning": 0.1897665,
          "found": []
        },
        "P12": {
          "skills": 0.0,
          "meaning": 0.0,
          "found": []
        }
      }
    },
    {
      "name": "AI Engineer",
      "job": "Build retrieval systems for document search. Serve transformer models using Python, FastAPI and Docker.",
      "terms": [
        "Python",
        "Transformers",
        "FastAPI",
        "Docker"
      ],
      "scores": {
        "P04": {
          "skills": 0.7142857,
          "meaning": 0.6424576,
          "found": [
            "Python",
            "Transformers"
          ]
        },
        "P05": {
          "skills": 0.6428571,
          "meaning": 0.3959177,
          "found": [
            "Python",
            "FastAPI",
            "Docker"
          ]
        },
        "P06": {
          "skills": 0.5714286,
          "meaning": 0.4557205,
          "found": [
            "Transformers",
            "FastAPI"
          ]
        },
        "P15": {
          "skills": 0.4285714,
          "meaning": 0.4611702,
          "found": [
            "Python",
            "Docker"
          ]
        },
        "P03": {
          "skills": 0.4285714,
          "meaning": 0.3713245,
          "found": [
            "Python",
            "Docker"
          ]
        },
        "P11": {
          "skills": 0.3571429,
          "meaning": 0.3082463,
          "found": [
            "Python"
          ]
        },
        "P09": {
          "skills": 0.3571429,
          "meaning": 0.264301,
          "found": [
            "Python"
          ]
        },
        "P01": {
          "skills": 0.3571429,
          "meaning": 0.2596489,
          "found": [
            "Python"
          ]
        },
        "P07": {
          "skills": 0.3571429,
          "meaning": 0.1674393,
          "found": [
            "Python"
          ]
        },
        "P08": {
          "skills": 0.0714286,
          "meaning": 0.3875355,
          "found": [
            "Docker"
          ]
        },
        "P02": {
          "skills": 0.0,
          "meaning": 0.3276052,
          "found": []
        },
        "P13": {
          "skills": 0.0,
          "meaning": 0.2392981,
          "found": []
        },
        "P14": {
          "skills": 0.0,
          "meaning": 0.1973527,
          "found": []
        },
        "P12": {
          "skills": 0.0,
          "meaning": 0.1307746,
          "found": []
        },
        "P10": {
          "skills": 0.0,
          "meaning": 0.1265968,
          "found": []
        }
      }
    },
    {
      "name": "ML Engineer",
      "job": "Train PyTorch models in Python and automate reproducible deployment with Docker and MLflow.",
      "terms": [
        "Python",
        "PyTorch",
        "Docker",
        "MLflow"
      ],
      "scores": {
        "P08": {
          "skills": 0.6428571,
          "meaning": 0.8947431,
          "found": [
            "PyTorch",
            "Docker",
            "MLflow"
          ]
        },
        "P07": {
          "skills": 0.7857143,
          "meaning": 0.5687323,
          "found": [
            "Python",
            "PyTorch",
            "MLflow"
          ]
        },
        "P15": {
          "skills": 0.5714286,
          "meaning": 0.5997825,
          "found": [
            "Python",
            "Docker"
          ]
        },
        "P05": {
          "skills": 0.5714286,
          "meaning": 0.4051831,
          "found": [
            "Python",
            "Docker"
          ]
        },
        "P03": {
          "skills": 0.5714286,
          "meaning": 0.3692676,
          "found": [
            "Python",
            "Docker"
          ]
        },
        "P01": {
          "skills": 0.3571429,
          "meaning": 0.4163134,
          "found": [
            "Python"
          ]
        },
        "P06": {
          "skills": 0.3571429,
          "meaning": 0.3155026,
          "found": [
            "PyTorch"
          ]
        },
        "P09": {
          "skills": 0.3571429,
          "meaning": 0.2818122,
          "found": [
            "Python"
          ]
        },
        "P11": {
          "skills": 0.3571429,
          "meaning": 0.2408275,
          "found": [
            "Python"
          ]
        },
        "P04": {
          "skills": 0.3571429,
          "meaning": 0.187381,
          "found": [
            "Python"
          ]
        },
        "P02": {
          "skills": 0.0,
          "meaning": 0.2981811,
          "found": []
        },
        "P13": {
          "skills": 0.0,
          "meaning": 0.1163191,
          "found": []
        },
        "P10": {
          "skills": 0.0,
          "meaning": 0.0887024,
          "found": []
        },
        "P14": {
          "skills": 0.0,
          "meaning": 0.0830299,
          "found": []
        },
        "P12": {
          "skills": 0.0,
          "meaning": 0.0109661,
          "found": []
        }
      }
    },
    {
      "name": "Data Scientist",
      "job": "Analyze experiments in Python and SQL, train predictive models with scikit-learn and present findings in Tableau.",
      "terms": [
        "Python",
        "SQL",
        "scikit-learn",
        "Tableau"
      ],
      "scores": {
        "P09": {
          "skills": 0.9285714,
          "meaning": 0.5543873,
          "found": [
            "Python",
            "SQL",
            "scikit-learn"
          ]
        },
        "P01": {
          "skills": 0.7142857,
          "meaning": 0.3709585,
          "found": [
            "Python",
            "SQL"
          ]
        },
        "P10": {
          "skills": 0.4285714,
          "meaning": 0.576221,
          "found": [
            "SQL",
            "Tableau"
          ]
        },
        "P11": {
          "skills": 0.4285714,
          "meaning": 0.5128111,
          "found": [
            "Python",
            "Tableau"
          ]
        },
        "P03": {
          "skills": 0.7142857,
          "meaning": 0.2233819,
          "found": [
            "Python",
            "SQL"
          ]
        },
        "P04": {
          "skills": 0.3571429,
          "meaning": 0.3601193,
          "found": [
            "Python"
          ]
        },
        "P07": {
          "skills": 0.3571429,
          "meaning": 0.3259822,
          "found": [
            "Python"
          ]
        },
        "P02": {
          "skills": 0.3571429,
          "meaning": 0.3002108,
          "found": [
            "SQL"
          ]
        },
        "P15": {
          "skills": 0.3571429,
          "meaning": 0.2228755,
          "found": [
            "Python"
          ]
        },
        "P14": {
          "skills": 0.3571429,
          "meaning": 0.2177528,
          "found": [
            "SQL"
          ]
        },
        "P05": {
          "skills": 0.3571429,
          "meaning": 0.1271154,
          "found": [
            "Python"
          ]
        },
        "P08": {
          "skills": 0.0,
          "meaning": 0.2821415,
          "found": []
        },
        "P06": {
          "skills": 0.0,
          "meaning": 0.2711562,
          "found": []
        },
        "P13": {
          "skills": 0.0,
          "meaning": 0.1274571,
          "found": []
        },
        "P12": {
          "skills": 0.0,
          "meaning": 0.1263855,
          "found": []
        }
      }
    },
    {
      "name": "Software Engineer",
      "job": "Build accessible React applications in TypeScript with Node.js services and PostgreSQL storage.",
      "terms": [
        "TypeScript",
        "React",
        "Node.js",
        "PostgreSQL"
      ],
      "scores": {
        "P13": {
          "skills": 0.6428571,
          "meaning": 0.7183702,
          "found": [
            "React",
            "Node.js",
            "PostgreSQL"
          ]
        },
        "P14": {
          "skills": 0.6428571,
          "meaning": 0.6734821,
          "found": [
            "TypeScript",
            "Node.js",
            "PostgreSQL"
          ]
        },
        "P12": {
          "skills": 0.7142857,
          "meaning": 0.5176573,
          "found": [
            "TypeScript",
            "React"
          ]
        },
        "P15": {
          "skills": 0.3571429,
          "meaning": 0.4172861,
          "found": [
            "TypeScript"
          ]
        },
        "P03": {
          "skills": 0.0,
          "meaning": 0.2035718,
          "found": []
        },
        "P11": {
          "skills": 0.0,
          "meaning": 0.2012363,
          "found": []
        },
        "P05": {
          "skills": 0.0,
          "meaning": 0.1720847,
          "found": []
        },
        "P02": {
          "skills": 0.0,
          "meaning": 0.1541303,
          "found": []
        },
        "P08": {
          "skills": 0.0,
          "meaning": 0.1312123,
          "found": []
        },
        "P01": {
          "skills": 0.0,
          "meaning": 0.1138555,
          "found": []
        },
        "P04": {
          "skills": 0.0,
          "meaning": 0.1009325,
          "found": []
        },
        "P09": {
          "skills": 0.0,
          "meaning": 0.0906597,
          "found": []
        },
        "P06": {
          "skills": 0.0,
          "meaning": 0.0902148,
          "found": []
        },
        "P10": {
          "skills": 0.0,
          "meaning": 0.0599146,
          "found": []
        },
        "P07": {
          "skills": 0.0,
          "meaning": 0.0,
          "found": []
        }
      }
    }
  ]
};
