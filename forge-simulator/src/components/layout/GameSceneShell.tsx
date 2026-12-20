import React from 'react';

export type SceneId = 'home' | 'mining' | 'smelting' | 'forging' | 'shop';

export interface GameSceneShellProps {
  scene?: SceneId;
  backgroundSrc?: string;
  characterSrc?: string;
  hideCharacter?: boolean;
  hideHud?: boolean;
  topHeader?: React.ReactNode;
  navRail?: React.ReactNode;
  leftPanel?: React.ReactNode;
  hideLeftPanel?: boolean;
  rightInspector?: React.ReactNode;
  actionDial?: React.ReactNode;
  rightDial?: React.ReactNode;
  hideRightColumn?: boolean;
  centerOverlay?: React.ReactNode;
  centerContent?: React.ReactNode;
  bottomCenterContent?: React.ReactNode;
}

/**
 * Global Compact Reference Shell (zero wasted space!):
 * - Left Panel: compact 276px tall panel (pure frameless PNG item cards)
 * - Center Stage: huge unobstructed hero stage for zoomed-in centered Blacksmith & Workshop
 * - Right Column: compact 252px auto-height Inspector at top-right + Iconic Circular Bronze
 *   Action Medallion at bottom-right (leaves middle-right background wide open!)
 */
export const GameSceneShell: React.FC<GameSceneShellProps> = ({
  leftPanel,
  hideLeftPanel = false,
  rightInspector,
  actionDial,
  rightDial,
  hideRightColumn = false,
  centerOverlay,
  centerContent,
  bottomCenterContent,
}) => {
  const dialSlot = actionDial ?? rightDial;
  const centerSlot = centerOverlay ?? centerContent;

  return (
    <div className="flex-1 min-h-0 h-full w-full flex items-stretch justify-between px-2.5 pt-1 pb-2.5 gap-2.5 overflow-hidden pointer-events-none">
      {/* LEFT COMPACT PANEL (278px — collapses cleanly to w-0 during Steps 2–6 & Expanded Atlas!) */}
      {leftPanel !== undefined && (
        <aside
          className={`h-full flex flex-col min-h-0 shrink-0 transition-all duration-300 ease-out ${
            hideLeftPanel
              ? 'w-0 -translate-x-[320px] opacity-0 pointer-events-none -mr-2.5 overflow-hidden'
              : 'w-[278px] xl:w-[304px] translate-x-0 opacity-100 pointer-events-auto'
          }`}
        >
          {leftPanel}
        </aside>
      )}

      {/* CENTER HERO STAGE (Wide-open workshop + centered zoomed-in Blacksmith) */}
      <main className="flex-1 min-w-0 h-full relative flex flex-col justify-between items-center pointer-events-none overflow-hidden">
        <div className="flex-1 min-h-0 w-full flex items-center justify-center">
          {centerSlot && (
            <div className="w-full max-w-4xl pointer-events-auto">{centerSlot}</div>
          )}
        </div>
        {bottomCenterContent && (
          <div className="shrink-0 w-full flex justify-center pb-0.5 pointer-events-auto">
            {bottomCenterContent}
          </div>
        )}
      </main>

      {/* RIGHT COMPACT COLUMN (Auto-height Inspector top-right + Centered Breathable Action Medallion) */}
      {!hideRightColumn && (rightInspector || dialSlot) && (
        <aside className="w-[256px] xl:w-[276px] h-full flex flex-col justify-between items-center shrink-0 gap-2 min-h-0 pointer-events-none">
          <div className="w-full pointer-events-auto max-h-[calc(100%-164px)] flex flex-col min-h-0 overflow-hidden">
            {rightInspector}
          </div>
          {dialSlot && (
            <div className="shrink-0 self-center pb-5 pr-2 pointer-events-auto">{dialSlot}</div>
          )}
        </aside>
      )}
    </div>
  );
};
