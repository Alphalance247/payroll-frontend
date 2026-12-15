const AssistantFloatingButton = ({ onClick }: { onClick: () => void }) => {
  return (
    <button
      type="button"
      aria-label="Open assistant"
      onClick={onClick}
      className="fixed bottom-6 right-6 z-[2000] w-[56px] h-[56px] flex items-center justify-center rounded-[48px] bg-[#0C111D] shadow-[0_4px_16px_0_rgba(17,17,26,0.10),0_8px_24px_0_rgba(17,17,26,0.10),0_16px_56px_0_rgba(17,17,26,0.10)] select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/chat-logo.svg"
        alt=""
        width={24}
        height={24}
        draggable={false}
      />
    </button>
  );
};

export default AssistantFloatingButton;
