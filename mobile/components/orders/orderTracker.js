import { Text, View } from "react-native";
import { Check } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { ORDER_STATUS, STEPS } from "@/constant/orderStatus";
import { formatDateTime } from "@/utils/date";

export default function OrderTracker({ status, history = [] }) {
    const idx = STEPS.indexOf(status);
    const last = STEPS.length - 1;
    const at = Object.fromEntries(history.map((h) => [h.status, h.at]));

    return (
        <View style={MAINS.ordTrack}>
            {STEPS.map((key, i) => {
                const cfg = ORDER_STATUS[key];
                const Icon = cfg.icon;
                const reached = i <= idx;
                const finished = reached && (i < idx || idx === last);
                const current = reached && !finished;
                return (
                    <View key={key} style={MAINS.ordStep}>
                        <View style={MAINS.ordStepLine}>
                            <View style={[MAINS.ordLine, i === 0 && { opacity: 0 }, reached && MAINS.ordLineOn]} />
                            <View style={[MAINS.ordCircle, reached && MAINS.ordCircleOn, current && MAINS.ordCircleNow]}>
                                {finished
                                    ? <Check size={16} color="#fff" strokeWidth={3} />
                                    : <Icon size={16} color={reached ? "#fff" : "#9CA3AF"} />}
                            </View>
                            <View style={[MAINS.ordLine, i === last && { opacity: 0 }, i < idx && MAINS.ordLineOn]} />
                        </View>
                        <Text style={MAINS.ordStepLabel}>{cfg.label}</Text>
                        {!!at[key] && <Text style={MAINS.ordStepDate}>{formatDateTime(at[key])}</Text>}
                    </View>
                );
            })}
        </View>
    );
}