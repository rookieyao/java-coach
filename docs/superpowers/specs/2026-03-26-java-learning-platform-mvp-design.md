# Java Learning Platform MVP Design

## 1. Background

The project goal is to build a personal web-based Java learning platform that uses local Obsidian notes as the content source. The platform is not a note editor or content authoring system. Its first responsibility is to curate, structure, and present existing Java learning material as a progressive, interactive learning experience.

The primary user is a single experienced Java engineer. The product should therefore assume baseline engineering knowledge and optimize for structured learning, interview preparation, and mapping concepts to real engineering scenarios rather than beginner onboarding.

## 2. Product Definition

The MVP is:

- A personal Java learning web application
- Backed by curated local Obsidian Markdown files
- Organized as a progressive learning map with stages and levels
- Focused on content orchestration and interactive learning

The MVP is not:

- A CMS or note editing platform
- A full-text knowledge management replacement for Obsidian
- An AI live tutor
- A multi-user learning system
- A video course platform

## 3. Product Goals

The MVP must achieve the following:

1. Convert a curated subset of local Java notes into a structured learning path
2. Present that path as a visual, progressive, level-based experience
3. Make each lesson more interactive than raw Markdown through diagrams, examples, and lightweight assessment
4. Support a mixed learning goal:
   - interview preparation
   - engineering practice mapping
5. Track learning progress, completed levels, and review items locally

## 4. User and Learning Orientation

### 4.1 Target User

The first and only MVP user is the repository owner: an experienced Java engineer learning and consolidating Java-related technical stacks.

### 4.2 Learning Orientation

The product uses a mixed orientation:

- Primary sequence: reinforce interview-critical Java foundations
- Secondary sequence: connect each topic to real engineering use, failure modes, and troubleshooting

In practical terms, each learning unit should answer:

- What is this concept?
- How does it get asked in interviews?
- How does it appear in real projects?
- What common pitfalls or failure modes matter?

## 5. MVP Scope

### 5.1 In Scope

- Read curated local Obsidian Markdown files
- Use a curated course manifest to map notes into modules and levels
- Render a visual Java learning roadmap
- Render individual lesson pages with structured sections
- Provide lightweight quizzes after lessons
- Track progress locally
- Recommend next steps based on completion status

### 5.2 Out of Scope

- Editing or writing note content from the web UI
- Full automatic ingestion of all Java-related Obsidian content
- AI-generated large-scale lesson creation
- Real-time chat teaching
- Complex auth, accounts, or collaboration
- Server-side content management workflows

## 6. Content Strategy

### 6.1 Source Strategy

The MVP uses a hybrid curation model:

- The system does not ingest the entire Obsidian vault blindly
- A recommended set of Java notes is selected first
- The user confirms the selection
- The confirmed notes are mapped into modules and lessons

### 6.2 Content Principles

- One lesson should focus on one high-value concept
- One source note can be split into multiple lessons
- Notes are source material, not final UI pages
- Lessons should be normalized into a common presentation structure

### 6.3 Lesson Template

Each lesson page should use the same structure:

1. Core concept
2. Visual explanation
3. Code example
4. Interview perspective
5. Engineering practice perspective
6. Common pitfalls
7. Short quiz

## 7. Learning Path Structure

The agreed Java learning path for the broader product direction is:

1. Java Basics
2. Collections
3. Concurrency / JUC
4. JVM
5. Spring
6. Database / Transactions
7. Distributed Systems Introduction

For the MVP, the first release should emphasize the highest-value modules for an experienced Java engineer:

1. Collections
2. Concurrency / JUC
3. JVM
4. Spring
5. Database / Transactions

Java Basics and Distributed Systems Introduction remain part of the roadmap, but they should not dominate the first release unless the implementation remains small and stable.

## 8. Candidate Content for First Release

The following content sources were explicitly approved for retention as candidates.

### 8.1 Planning and Structuring References

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\002-核心竞争力提升指南.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\003-面试准备知识库.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\12周学习计划_从3.13开始.md`

These are primarily planning and structuring references rather than direct end-user lesson pages.

### 8.2 Collections / Concurrency / JUC

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\AQS 万字图文全面解析.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Java中的ThreadLocal.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Java线程池实现原理及其在美团业务中的实践.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\全面了解 JDK 线程池实现原理.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\不可不说的Java“锁”事.md`

### 8.3 JVM

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\JVM 面试的 30 个知识点.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\JVM 垃圾收集器.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Java-直接内存 DirectMemory 详解.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_04ai-相关的回答\JVM 性能排查指南：内存泄漏与 CPU 飙高.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_05ouput\java技术点canvas图\JVM内存模型详解.md`

### 8.4 Spring

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Spring MVC 原理.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Spring 帮助你更好的理解Spring循环依赖.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Spring 循环依赖及解决方式.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\Spring中眼花缭乱的BeanDefinition.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_05ouput\java技术点canvas图\SpringBoot自动装配原理详解.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_05ouput\java技术点canvas图\Spring中Bean的生命周期详解.md`

### 8.5 Database / Transactions

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\MySQL中的事务和MVCC.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\MySQL事务_事务隔离级别详解.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\彻底理解 MySQL 的索引机制.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\深入理解 MySQL 底层实现.md`

### 8.6 Distributed Systems Introduction

- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\分布式一致性理论与算法.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\分布式一致性算法 Raft.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\分布式唯一 ID 解析.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\缓存 如何保证缓存与数据库的双写一致性？.md`
- `D:\obsidian-workspace\10_Projects\14_java-knowledge\14_02极客时间-文章\服务注册与发现原理剖析（Eureka、Zookeeper、Nacos）.md`

## 9. MVP Information Architecture

### 9.1 Home

The home page should show:

- Java roadmap overview
- current progress summary
- recently visited lessons
- recommended next lesson
- module completion summary

### 9.2 Learning Map

The learning map should visualize:

- modules
- levels within modules
- dependency order
- current status: locked, available, completed

This should feel like progression, not like a plain document tree.

### 9.3 Lesson Page

Each lesson page should:

- focus on one concept
- keep the user on a single guided path
- reveal complexity in sections
- support responsive layout

### 9.4 Review / Progress

The progress area should show:

- completed lessons
- quiz performance
- weak points
- pending review items

## 10. Interaction Model

The MVP should feel interactive, but the interaction must remain lightweight and deterministic.

Required interaction patterns:

- roadmap node click-through
- lesson section navigation
- code example switching or expansion
- simple animations for concept reveal
- short quizzes with immediate feedback
- progression state updates after completion

Explicitly not required for MVP:

- AI conversation
- open-ended grading
- dynamic exercise generation
- multiplayer or social mechanics

## 11. Visual Direction

The UI should feel more like a structured learning product than a note reader.

Desired characteristics:

- clear staged progression
- visible momentum and completion
- concept diagrams where helpful
- lightweight motion
- responsive behavior on desktop and mobile

Visual complexity should support comprehension. It must not become ornamental or slow down reading.

## 12. Data and Content Model

The MVP should separate source content from presentation structure.

Recommended model:

- `source notes`: local Markdown files from Obsidian
- `course manifest`: explicit mapping from notes to modules and lessons
- `lesson model`: normalized page content structure
- `progress model`: local user completion and quiz state

This separation is important because:

- source notes are not consistently UI-ready
- multiple lessons may come from one note
- lesson ordering is a product decision, not a file tree decision

## 13. Recommended First-Release Module Breakdown

The first release should start with approximately 20 to 30 lessons total.

Recommended lesson clusters:

### 13.1 Collections

- HashMap
- ConcurrentHashMap

### 13.2 Concurrency / JUC

- synchronized and lock basics
- AQS
- thread pool principles
- thread pool tuning and pitfalls
- ThreadLocal

### 13.3 JVM

- memory model
- object memory lifecycle
- garbage collection
- direct memory
- troubleshooting JVM memory or CPU issues

### 13.4 Spring

- Bean lifecycle
- BeanDefinition and container basics
- circular dependency
- MVC request flow
- auto-configuration

### 13.5 Database / Transactions

- index fundamentals
- transaction isolation
- MVCC
- locking and common transaction pitfalls

## 14. Non-Functional Constraints

The MVP should satisfy these constraints:

- local-first content access
- no dependence on remote content generation
- simple and maintainable implementation
- easy future expansion of modules and lessons
- stable rendering even when source Markdown varies in quality

## 15. Risks and Mitigations

### Risk 1: Source notes are inconsistent

Mitigation:

- use a curated manifest
- normalize lesson structure
- avoid direct raw-note rendering as the only experience

### Risk 2: MVP becomes a document viewer

Mitigation:

- enforce lesson template
- add roadmap, progression, and quizzes
- add interview and engineering lenses to every lesson

### Risk 3: Scope drift into AI tutor or CMS

Mitigation:

- keep authoring out of scope
- keep AI chat out of scope
- prioritize curation and interaction only

### Risk 4: Too many modules at launch

Mitigation:

- prioritize the five core first-release modules
- keep initial lesson count constrained

## 16. Recommended Technical Direction

For implementation, the MVP should likely use:

- a React-based web frontend
- local Markdown parsing
- a local manifest for course structure
- local persistence for progress

The architecture should remain simple because product differentiation comes from content orchestration and learning interaction, not backend complexity.

## 17. Approval State

The following decisions are approved:

- product type: content orchestration plus learning interaction platform
- user type: personal use for an experienced Java engineer
- learning orientation: mixed interview preparation plus engineering practice
- path direction: `Java Basics -> Collections -> Concurrency/JUC -> JVM -> Spring -> Database/Transactions -> Distributed Systems Introduction`
- content ingestion: recommended subset first, then user confirmation
- interaction boundary: roadmap, lesson interaction, quizzes, progress, no AI live tutor
- candidate content set: retain all recommended items listed above

## 18. Next Step

The next step after this spec is to write an implementation plan that converts this design into:

- concrete technical architecture
- course manifest structure
- page and component breakdown
- data model
- phased implementation tasks
