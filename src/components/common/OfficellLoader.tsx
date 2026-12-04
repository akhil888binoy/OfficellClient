import Shuffle from '../../styles/Shuffle';

export const OfficellLoader = () => (
  <div role="status" aria-label="Loading" className="flex w-full justify-center py-10">
    <Shuffle text="⟢ OFFICELL" className="font-arimo text-xl font-bold text-white" shuffleDirection="right" duration={0.35} animationMode="evenodd" shuffleTimes={1} ease="power3.out" stagger={0.03} threshold={0.1} loop respectReducedMotion />
  </div>
);
