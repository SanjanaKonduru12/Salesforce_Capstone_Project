# Salesforce_Capstone_Project
CAMPUSCONNECT 360
Solution Design Document & Architecture Reference
Salesforce-Based Student Admissions & Campus Placement Management System

 1. Business Context & Project Scope
When I started designing CampusConnect 360, the goal was straightforward: replace the scattered spreadsheets, email threads, and manual sign-offs that most colleges still deal with during admissions and final-year placements. Right now, admissions teams chase documents across inboxes, interviewers score candidates in separate sheets, and the Dean of Academics has to wait days just to see how many seats are actually filled across quotas.
I built CampusConnect 360 on Salesforce Developer Edition to bring the entire student lifecycle onto one platform—from the moment a walk-in or online applicant submits their form, through document verification, eligibility checks, interviews, merit list publication, scholarship approval, and offer letter generation, all the way to final-year campus placement drives and executive dashboards.
•	Admissions Pipeline: Captures student applications across Merit, Management, Walk-in, and International quotas, tracks supporting documents with SLA reminders, runs rule-based eligibility checks, and generates PDF offer letters.
•	Placement Drives: Manages visiting companies, job roles, compensation packages (CTC), student applications, shortlisting via a custom Lightning Web Component drive board, and final offer acceptance.
•	Executive Visibility: Gives Campus Directors and the Dean of Academics real-time visibility through nine reports (R1–R9), a weekly Monday morning email subscription, and the CampusConnect Command Centre dynamic dashboard.


3. Developer Edition Licence Plan & Persona Mapping
Because Salesforce Developer Edition caps full Salesforce user licenses (typically two active Salesforce licenses per org), I carefully mapped our test users so every persona could be demonstrated cleanly using Login As without hitting license limits.
<img width="917" height="377" alt="image" src="https://github.com/user-attachments/assets/43386a2d-cbea-4da2-95f0-b79fd775688e" />

4. Entity Relationship Diagram (ERD) & Data Dictionary
I structured the data model around eight core objects (seven custom objects plus standard Contact) and one Custom Metadata Type (Eligibility_Rule__mdt) so admission rules can be updated by admins without touching Apex code. A deliberate design choice was making Application__c a Lookup child of Programme__c rather than Master-Detail—this keeps ownership independent so we can enforce Apex Managed Sharing for interviewers and preserve historical applications even if a programme changes.
<img width="1050" height="610" alt="image" src="https://github.com/user-attachments/assets/f5f68870-8648-406e-a9fb-176680375bd2" />


3.1 Core Object & Field Dictionary
<img width="905" height="797" alt="image" src="https://github.com/user-attachments/assets/429edd2b-7fd2-4749-bea1-18269348d40f" />

4. Multi-Tier Security Model
I used a defense-in-depth security approach: lock down Organization-Wide Defaults (OWD) to Private where sensitive applicant or placement data lives, then selectively open access using the Role Hierarchy, Permission Sets, Sharing Rules, and Apex Managed Sharing for dynamic interviewer assignments.
<img width="904" height="479" alt="image" src="https://github.com/user-attachments/assets/4ceb0c49-87fc-4a92-8405-acec77f8d4e6" />


5. Automation Inventory & Flow vs. Apex Decisions
My rule of thumb throughout this build was to use declarative tools (Flows, Validation Rules, Approval Processes) wherever the platform handles the job cleanly, and drop into Apex only when I needed OOP extensibility, bulk-safe intra-batch locking, asynchronous processing, PDF rendering, or custom sharing.
<img width="742" height="753" alt="image" src="https://github.com/user-attachments/assets/bbfd206a-10db-4c8f-806c-5b0a2d1c4647" />


6. Apex Class, Visualforce & LWC Architecture
6.1 Apex Class Architecture
ApplicationTrigger (before/after insert, update)
  └── ApplicationTriggerHandler (extends TriggerHandler, static recursion guard)
        ├── EligibilityEngine (OOP evaluator reading Eligibility_Rule__mdt)
        └── SeatIntakeService (checks Programme__c.Total_Intake__c vs Seats_Filled__c)

InterviewTrigger (after insert, update)
  └── InterviewSharingService (creates/deletes Application__Share rows)

MeritListJob (implements Queueable)
  └── Ranks eligible Application__c records -> publishes Merit_List_Published__e

OfferLetterExtension (Visualforce Controller Extension for OfferLetter.vfp)
DriveBoardController (@AuraEnabled with WITH USER_MODE for LWC driveBoard)

6.2 Visualforce & LWC MVC Diagrams
<img width="836" height="190" alt="image" src="https://github.com/user-attachments/assets/8c7f00c1-e365-40d1-88e2-539b81b39477" />

7. Reports & Executive Dashboard Catalogue
All nine reports live inside the CampusConnect Reviews folder (shared View-only with Campus Directors). Report R3 is scheduled as a weekly subscription every Monday at 9:00 AM to Admissions Heads.
<img width="838" height="553" alt="image" src="https://github.com/user-attachments/assets/d8d2f83a-b66d-441a-b46b-672c5c1c25f6" />


The CampusConnect Command Centre dashboard is configured as a Dynamic Dashboard (running as the logged-in viewer) with Campus and Programme dashboard filters. It reads top-down across three rows: KPIs (Applications This Cycle metric with red/amber/green thresholds and Seat Fill % gauge targeting 95%), Trends (Admission Funnel, Applications by Country donut, and Offers Accepted per Week line chart), and Detail (Placement Rate by Programme and Average Offered CTC bar charts).
<img width="1050" height="486" alt="image" src="https://github.com/user-attachments/assets/512e91f3-77a6-4705-9b1f-fd44cf9e1d3e" />


8. Apex Test Results & Code Coverage
All local Apex tests pass with 87% overall code coverage across the org, comfortably exceeding Salesforce's 75% deployment minimum. Test data is isolated via TestDataFactory so tests never rely on existing org records.
<img width="840" height="224" alt="image" src="https://github.com/user-attachments/assets/1af91fc9-4ef6-44ec-bb7e-e91e20bf83af" />


10. Known Limitations & Environment Constraints
•	Developer Edition License Caps: Developer Edition provides only two full Salesforce licenses and allows a maximum of three dynamic dashboards, which required careful persona mapping via Login As for multi-user demos.
•	No Native Sandboxes: Because Developer Edition does not include sandboxes, deployment verification was performed by pushing the SFDX Git repository to a second free Developer Edition org via sf project deploy start.
•	State & Country Picklists: Org-wide State & Country Picklist rules require standard country names (e.g., United States) when creating test Contact records.
•	Interviewer Lookup Filter: The Interviewer__c lookup on Interview__c filters active users appropriately, meaning test data must reference active org users when inserting interview records.
# Salesforce DX Project

Salesforce DX is a development approach that brings source-driven development, team collaboration, and continuous integration to the Salesforce Platform. Instead of working directly in an org through a web browser, you work with metadata as source files in a local DX project, track changes in version control, and deploy through automated processes.

This project template gets you started with the tools and structure you need to build Salesforce applications using source control, scratch orgs, and the Salesforce CLI.

## Prerequisites

Before you start, make sure you have:

- **Salesforce CLI** - Download from [developer.salesforce.com/tools/salesforcecli](https://developer.salesforce.com/tools/salesforcecli). See [Install Salesforce CLI](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_install_cli.htm) for details.
- **VS Code with Salesforce Extension Pack** - See [Installation Instructions](https://developer.salesforce.com/docs/platform/sfvscode-extensions/guide/install.html) for details. Includes the Agentforce Vibes extension.
- **A development org** - Sign up for a free Developer Edition org [here](https://developer.salesforce.com/signup).
- **Dev Hub enabled** (optional, required to create scratch orgs) - You can enable Dev Hub in your development org under Setup > Dev Hub.  See [Provide Developers Access to Salesforce DX Tools](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_setup_dx_tools.htm).

## Project Structure

Your DX project follows this structure:

- **`force-app/main/default/`** - Your metadata source files live in this default package directory. You can configure additional package directories in the `sfdx-project.json` file.
- **`config/`** - Scratch org definitions and project settings
- **`scripts/`** - Automation scripts for common tasks
- **`sfdx-project.json`** - Project manifest that defines package directories, namespace, API version, and other project-level settings

See [Salesforce DX Project Configuration](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_ws_config.htm).

## Get Started

Ready to start developing? The [Get Started with Salesforce DX](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_get_started_dx.htm) guide walks you through your first project, from creating a scratch org to creating a simple Apex class or LWC to deploying your code to a sandbox.

## Common Salesforce CLI Commands

Here are common CLI commands that you'll use the most:

- `sf org login web`: Authorize an org
- `sf org open`: Open your org in a browser
- `sf org create scratch`: Create a scratch org
- `sf project deploy start`: Deploy metadata to your org
- `sf project retrieve start`: Retrieve metadata from your org
- `sf template generate <artifact>`: Scaffold new components, such as Apex classes and triggers, LWC components, Lightning apps, and more
- `sf apex <command>`: Run Apex tests, run anonymous Apex blocks, and view logs
- `sf data <command>`: Work with test data
- `sf alias <command>`: Manage org aliases
- `sf config <command>`: Configure CLI settings

## Use Agentforce Vibes to Build Lightning Apps

Transform your ideas into custom Lightning apps that extend CRM workflows directly in Lightning Experience. Through natural conversations with Agentforce Vibes, implement custom objects and fields, complex business logic, and dynamic UI components. See [Build a Lightning App Using Agentforce Vibes](https://developer.salesforce.com/docs/platform/einstein-for-devs/guide/lexapp-overview.html).

## Additional Resources

- [Agentforce Vibes Developer Guide](https://developer.salesforce.com/docs/platform/einstein-for-devs/guide/einstein-overview.html)
- [Salesforce CLI Installation Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_intro.htm)
- [Salesforce DX Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/)
- [Salesforce CLI Command Reference](https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/)
- [Salesforce CLI Plugin Development Guide](https://developer.salesforce.com/docs/platform/salesforce-cli-plugin/guide/conceptual-overview.html)
- [Salesforce VS Code Extensions Documentation](https://developer.salesforce.com/tools/vscode/)

