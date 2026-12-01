export interface MemoryLayer {
  title: string
  purpose: string
  access: string
  latency?: string
  capacity?: string
}

export const memoryLayers = {
  cpu: {
    title: '文件数据如何到达 CPU',
    purpose: '读取尚未缓存在内存中的文件时，操作系统从 SSD 或 HDD 把数据读入主存。',
    access: '程序读取这些数据时，CPU 会先查缓存。缓存未命中时，硬件从主存取回一整条缓存行。加载指令把所需的值送入寄存器，供后续指令使用。',
  },
  registers: {
    title: '寄存器',
    purpose: '保存 CPU 当前指令要用的操作数和运算结果。',
    access: '指令可以指定要使用的寄存器。例如，加法指令可以从两个寄存器取值，再把结果写回目标寄存器。',
    latency: '约一个 CPU 周期量级',
    capacity: '每核几十个通用寄存器',
  },
  l1: {
    title: 'L1 缓存',
    purpose: '最靠近 CPU 执行单元的缓存，通常由各核心独享，并分为指令缓存和数据缓存。',
    access: '加载指令读取数据时，若在 L1 数据缓存命中，就能直接取得所需的值。',
    latency: '约 1 ns',
    capacity: '每核数十 KiB',
  },
  l2: {
    title: 'L2 缓存',
    purpose: '保存比 L1 更多的缓存行，常由单个 CPU 核心独享。',
    access: 'L1 未命中时，通常向 L2 请求数据。若 L2 命中，可用这一整条缓存行填充 L1。',
    latency: '数 ns',
    capacity: '每核数百 KiB 至数 MiB',
  },
  l3: {
    title: 'L3 缓存',
    purpose: '容量比 L2 更大，通常由多个核心共享。具体的缓存组织取决于处理器。',
    access: '在这套层级中，L2 未命中后会查 L3。若 L3 也未命中，再访问主存。',
    latency: '数十 ns',
    capacity: '数 MiB 至数十 MiB',
  },
  dram: {
    title: 'DRAM 主存',
    purpose: '存放正在运行的程序和数据。DRAM 需定期刷新，断电会丢失数据。',
    access: '主存同时服务两类读取。缓存可以从它取回缓存行，程序也可以使用操作系统从硬盘读入主存的文件数据。',
    latency: '约 100 ns',
    capacity: '数 GiB 至数十 GiB',
  },
  ssd: {
    title: 'SSD',
    purpose: '通常用 NAND 闪存保存程序和文件，断电后仍能保留内容。',
    access: '文件尚未读入内存时，操作系统会发起 I/O 请求。SSD 通过电子电路读取闪存，没有机械寻道的等待。',
    latency: '约 100 µs',
    capacity: '数百 GB 至数 TB',
  },
  hdd: {
    title: 'HDD',
    purpose: '用旋转的磁性盘片保存程序和文件，断电后仍能保留内容。',
    access: '读取时，磁头要定位磁道，再等数据所在位置转到磁头下方。HDD 和 SSD 都能单独用作持久化存储，也可以同时安装。',
    latency: '约 10 ms',
    capacity: '数 TB',
  },
} satisfies Record<string, MemoryLayer>
