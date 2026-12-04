# Glossary (approved draft)

Source for `src/data/glossary.ts`. One line per term, written for non-specialists (≤ ~15 words).
Columns: id | term | aliases (other spellings used on the site) | short description | official docs.
Every link must be checked before use; if one is dead or redirects somewhere unrelated, replace it with
the vendor's current official docs page and note the change.

## Cloud

| id | term | aliases | short | docs |
|---|---|---|---|---|
| aws | AWS | Amazon Web Services | Amazon's cloud platform: rent servers, databases and storage on demand. | https://docs.aws.amazon.com/ |
| load-balancer | Load balancer | ALB, Application Load Balancer | Spreads incoming traffic across several servers so no single one is overloaded. | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html |
| auto-scaling | Auto Scaling group | Auto Scaling, ASG | Adds or removes servers automatically as traffic rises and falls. | https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html |
| rds | Amazon RDS | RDS, RDS Postgres | A managed database on AWS; backups and updates are handled for you. | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html |
| availability-zone | Availability zone | availability zones, AZ | A separate data center in an AWS region; using two survives an outage. | https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html |
| s3 | Amazon S3 | S3 | AWS storage for files, here the website itself. | https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html |
| cloudfront | CloudFront | | AWS's global network that serves a website fast from nearby locations. | https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html |
| lambda | AWS Lambda | Lambda | Runs code on demand without managing a server. | https://docs.aws.amazon.com/lambda/latest/dg/welcome.html |
| api-gateway | API Gateway | | AWS's front door for APIs: receives requests and passes them to code like Lambda. | https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html |
| ses | Amazon SES | SES | AWS's email-sending service. | https://docs.aws.amazon.com/ses/latest/dg/Welcome.html |
| render | Render | | A hosting service that runs web apps straight from a Git repository. | https://render.com/docs |
| vercel | Vercel | | A hosting platform for websites and frontend apps, made by the Next.js team. | https://vercel.com/docs |
| neon | Neon | | A cloud PostgreSQL database that can sleep when unused to save cost. | https://neon.com/docs |
| cloudflare-r2 | Cloudflare R2 | R2 | Cloud storage for files such as uploaded images. | https://developers.cloudflare.com/r2/ |
| supabase | Supabase | Supabase PostgreSQL | A hosted PostgreSQL database with sign-in and APIs built in. | https://supabase.com/docs |

## DevOps

| id | term | aliases | short | docs |
|---|---|---|---|---|
| terraform | Terraform | | Describes cloud infrastructure in code, so it can be rebuilt with one command. | https://developer.hashicorp.com/terraform/docs |
| iac | Infrastructure as code | IaC | Managing servers and networks with versioned code files instead of manual clicks. | https://developer.hashicorp.com/terraform/intro |
| docker | Docker | | Packages an app with everything it needs so it runs the same anywhere. | https://docs.docker.com/ |
| container | Container | containers, containerize | A lightweight, portable package holding an app and its dependencies. | https://docs.docker.com/learn/content/what-is-a-container/ |
| kubernetes | Kubernetes | K8s | Runs and scales many containers across a group of servers. | https://kubernetes.io/docs/home/ |
| ci-cd | CI/CD | continuous integration, continuous deployment | Automatically tests and deploys code every time it changes. | https://docs.github.com/en/actions/get-started/continuous-integration |
| github-actions | GitHub Actions | | GitHub's built-in automation for testing and deploying code. | https://docs.github.com/en/actions |
| oidc | OIDC | | Lets GitHub Actions sign in to AWS with short-lived access instead of stored keys. | https://docs.github.com/en/actions/concepts/security/openid-connect |
| github | GitHub | | Hosts code with full version history and tools for teamwork. | https://docs.github.com/ |
| linux | Linux | Ubuntu | The open-source operating system that runs most servers. | https://ubuntu.com/server/docs |
| bash | Bash | | The command-line language used to automate tasks on Linux. | https://www.gnu.org/software/bash/manual/ |
| health-check | Health check | /healthz/ | A page the load balancer checks regularly to confirm a server is working. | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html |

## Backend

| id | term | aliases | short | docs |
|---|---|---|---|---|
| api | API | APIs | A defined way for one program to ask another for data or actions. | https://developer.mozilla.org/en-US/docs/Glossary/API |
| rest-api | REST API | REST | A common style of web API that uses standard web requests. | https://developer.mozilla.org/en-US/docs/Glossary/REST |
| python | Python | | A popular, readable programming language for web, data and automation. | https://docs.python.org/3/ |
| django | Django | | A Python web framework with database, admin and security built in. | https://docs.djangoproject.com/ |
| java | Java | Java 21 | A widely used language for large, reliable business systems. | https://dev.java/learn/ |
| spring-boot | Spring Boot | | A Java framework for building production-ready web services quickly. | https://docs.spring.io/spring-boot/ |
| csharp | C# | | Microsoft's main programming language, used with .NET. | https://learn.microsoft.com/en-us/dotnet/csharp/ |
| aspnet-core | ASP.NET Core | .NET, .NET Core | Microsoft's framework for building web APIs and apps. | https://learn.microsoft.com/en-us/aspnet/core/ |
| nodejs | Node.js | Node | Runs JavaScript on servers instead of only in the browser. | https://nodejs.org/docs/latest/api/ |
| hono | Hono | | A small, fast framework for building web APIs in TypeScript. | https://hono.dev/docs/ |
| stripe | Stripe | | An online payments service for taking card payments securely. | https://docs.stripe.com/ |
| webhook | Webhook | | A message one service sends another when something happens, like a payment succeeding. | https://docs.stripe.com/webhooks |
| zod | Zod | | Checks that data has the expected shape before the app uses it. | https://zod.dev/ |

## Data

| id | term | aliases | short | docs |
|---|---|---|---|---|
| postgresql | PostgreSQL | Postgres | A popular open-source SQL database. | https://www.postgresql.org/docs/ |
| sql | SQL | SQL databases | The standard language for storing and querying data in databases. | https://www.postgresql.org/docs/current/tutorial-sql.html |
| pgvector | pgvector | PostgreSQL + pgvector | A PostgreSQL add-on that stores AI embeddings and finds similar ones fast. | https://github.com/pgvector/pgvector |
| usda-fdc | USDA FoodData Central | | The US government's public database of food nutrition facts. | https://fdc.nal.usda.gov/api-guide |
| kroger-api | Kroger API | | Kroger's public API for store products and prices. | https://developer.kroger.com/ |

## AI

| id | term | aliases | short | docs |
|---|---|---|---|---|
| rag | RAG | retrieval-augmented generation | The AI answers from documents fetched for each question, not from memory alone. | https://docs.spring.io/spring-ai/reference/api/retrieval-augmented-generation.html |
| embedding | Embedding | embeddings, embedded | A list of numbers that captures meaning, so similar text can be found. | https://aistudio.google.com/docs/embeddings |
| spring-ai | Spring AI | | Connects Java Spring apps to AI models and vector databases. | https://docs.spring.io/spring-ai/reference/ |
| gemini | Gemini | Google's Gemini | Google's family of AI models. | https://aistudio.google.com/docs |
| gpt-4o | GPT-4o | OpenAI GPT-4o, OpenAI | An OpenAI model that understands both text and images. | https://developers.openai.com/api/docs/models/gpt-4o |
| ocr | OCR | Tesseract, Tesseract.js, Tesseract OCR | Reads text from images, such as a photo of a receipt. | https://github.com/naptha/tesseract.js |

## Frontend

| id | term | aliases | short | docs |
|---|---|---|---|---|
| typescript | TypeScript | | JavaScript with types, which catches mistakes before code runs. | https://www.typescriptlang.org/docs/ |
| javascript | JavaScript | | The programming language of the web browser. | https://developer.mozilla.org/en-US/docs/Web/JavaScript |
| react | React | | A library for building interactive user interfaces from components. | https://react.dev/ |
| nextjs | Next.js | Next.js 14 | A React framework for full websites, with pages and server code. | https://nextjs.org/docs |
| vite | Vite | | A fast build tool and dev server for web apps. | https://vite.dev/guide/ |
| htmx | HTMX | | Adds interactivity to server-rendered pages without a JavaScript framework. | https://htmx.org/docs/ |
| tailwind | Tailwind CSS | Tailwind | A styling toolkit of small reusable CSS classes. | https://tailwindcss.com/docs |
| zustand | Zustand | | A small library for sharing app state between React components. | https://zustand.docs.pmnd.rs/ |
| leaflet | Leaflet | | A lightweight library for interactive maps. | https://leafletjs.com/reference.html |

## Tools

| id | term | aliases | short | docs |
|---|---|---|---|---|
| vitest | Vitest | | A fast tool for writing and running automated tests. | https://vitest.dev/guide/ |
| playwright | Playwright | | Automates real browsers to test a website end to end. | https://playwright.dev/docs/intro |
