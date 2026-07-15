import { ref } from 'vue'
import { jobsApi } from '@/api/jobs'

/** 岗位列表项展示文案 */
export function formatJobOptionLabel(row) {
  if (!row) return ''
  const title = row.job?.title || row.title || '未命名职位'
  const company = row.job?.companyName || ''
  return company ? `${title} · ${company}` : title
}

/** 与人岗匹配接口一致的岗位画像 ID */
export function jobProfileId(row) {
  return row?.id
}

export function useJobList() {
  const jobs = ref([])
  const loading = ref(false)

  function normalizeList(data) {
    if (Array.isArray(data)) return data
    if (data && Array.isArray(data.list)) return data.list
    return []
  }

  async function load() {
    loading.value = true
    try {
      // 优先走分页接口拉取更多岗位，避免下拉仅显示少量数据
      const size = 500
      let page = 1
      let total = 0
      let all = []
      do {
        const { data } = await jobsApi.listPaged({ page, size })
        const list = normalizeList(data)
        total = Number(data?.total || 0)
        all = all.concat(list)
        page += 1
      } while (all.length < total && page <= 8)

      if (all.length) {
        jobs.value = all
        return
      }

      // 兼容后端未启用分页接口
      const { data } = await jobsApi.list()
      jobs.value = normalizeList(data)
    } catch {
      jobs.value = []
    } finally {
      loading.value = false
    }
  }

  async function search(keyword) {
    loading.value = true
    try {
      const kw = String(keyword || '').trim()
      if (!kw) {
        await load()
        return
      }
      const { data } = await jobsApi.listPaged({ page: 1, size: 200, keyword: kw })
      jobs.value = normalizeList(data)
    } catch {
      jobs.value = []
    } finally {
      loading.value = false
    }
  }

  return { jobs, loading, load, search }
}
