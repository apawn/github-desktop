import * as React from 'react'
import { Repository } from '../../models/repository'
import { Dispatcher } from '../dispatcher'
import { syncClockwise } from '../octicons'
import { ToolbarButton } from './button'

interface IRefreshRepositoryButtonProps {
  readonly dispatcher: Dispatcher
  readonly repository: Repository
  readonly disabled: boolean
}

/** Refresh local changes and history without fetching from the remote. */
export function RefreshRepositoryButton({
  repository,
  dispatcher,
  disabled,
}: IRefreshRepositoryButtonProps) {
  const [refreshing, setRefreshing] = React.useState(false)

  const refresh = React.useCallback(async () => {
    if (disabled || refreshing) {
      return
    }

    setRefreshing(true)
    try {
      await dispatcher.refreshRepository(repository)
    } catch (error) {
      await dispatcher.postError(
        error instanceof Error ? error : new Error(String(error))
      )
    } finally {
      setRefreshing(false)
    }
  }, [disabled, refreshing, dispatcher, repository])

  return (
    <ToolbarButton
      className="refresh-repository-button"
      title="git status"
      tooltip="Refresh local changes and history"
      ariaLabel={
        refreshing
          ? 'Refreshing repository'
          : 'Run git status and refresh history'
      }
      icon={syncClockwise}
      iconClassName={refreshing ? 'spin' : undefined}
      disabled={disabled || refreshing}
      onClick={refresh}
    />
  )
}
