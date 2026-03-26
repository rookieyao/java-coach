import type { CourseManifest } from "@/lib/types/course";
import { buildVaultPath } from "@/lib/utils/paths";

export const courseManifest = {
  modules: [
    {
      slug: "collections",
      title: "Collections",
      lessons: [
        {
          slug: "hashmap-internals",
          title: "HashMap Internals",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "09 对比Hashtable、HashMap、TreeMap有什么不同？.md",
          ),
        },
        {
          slug: "concurrenthashmap-basics",
          title: "ConcurrentHashMap Basics",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "10 如何保证集合是线程安全的_ ConcurrentHashMap如何实现高效地线程安全？.md",
          ),
        },
      ],
    },
    {
      slug: "concurrency-juc",
      title: "Concurrency JUC",
      lessons: [
        {
          slug: "aqs-core",
          title: "AQS Core",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java 并发：JUC 入门与进阶",
            "10 AQS：保证并发安全的终极奥秘（上）.md",
          ),
        },
        {
          slug: "thread-pool-principles",
          title: "Thread Pool Principles",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "21 Java并发类库提供的线程池有哪几种？ 分别有什么特点？.md",
          ),
        },
        {
          slug: "threadlocal-pitfalls",
          title: "ThreadLocal Pitfalls",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java 并发编程 78 讲-完",
            "47 内存泄漏——为何每次用完 ThreadLocal 都要调用 remove()？.md",
          ),
        },
      ],
    },
    {
      slug: "jvm",
      title: "JVM",
      lessons: [
        {
          slug: "jvm-memory-model",
          title: "JVM Memory Model",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "29 Java内存模型中的happen-before是什么？.md",
          ),
        },
        {
          slug: "gc-collectors",
          title: "GC Collectors",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "27 Java常见的垃圾收集器有哪些？.md",
          ),
        },
        {
          slug: "jvm-troubleshooting",
          title: "JVM Troubleshooting",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "33 后台服务出现明显“变慢”，谈谈你的诊断思路？.md",
          ),
        },
      ],
    },
    {
      slug: "spring",
      title: "Spring",
      lessons: [
        {
          slug: "bean-lifecycle",
          title: "Bean Lifecycle",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Java核心技术面试精讲",
            "37 谈谈Spring Bean的生命周期和作用域？.md",
          ),
        },
        {
          slug: "circular-dependency",
          title: "Circular Dependency",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_02极客时间-文章",
            "Spring 循环依赖及解决方式.md",
          ),
        },
        {
          slug: "boot-auto-configuration",
          title: "Boot Auto Configuration",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "Spring Boot 实战开发",
            "05  自动配置：如何正确理解 Spring Boot 自动配置实现原理？.md",
          ),
        },
      ],
    },
    {
      slug: "database-transactions",
      title: "Database Transactions",
      lessons: [
        {
          slug: "mysql-indexes",
          title: "MySQL Indexes",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "MySQL实战45讲",
            "04  深入浅出索引（上）.md",
          ),
        },
        {
          slug: "transaction-isolation",
          title: "Transaction Isolation",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_03极客时间-专栏",
            "MySQL实战45讲",
            "03  事务隔离：为什么你改了我还看不见？.md",
          ),
        },
        {
          slug: "mvcc",
          title: "MVCC",
          sourcePath: buildVaultPath(
            "10_Projects",
            "14_java-knowledge",
            "14_02极客时间-文章",
            "MySQL的MVCC（多版本并发控制）.md",
          ),
        },
      ],
    },
  ],
} satisfies CourseManifest;
