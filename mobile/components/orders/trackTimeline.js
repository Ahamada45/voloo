import { Text, View } from "react-native";
import { Check } from "lucide-react-native";
import { MAINS } from "@/constant/main";
import { ORDER_STATUS, STEPS, TONES } from "@/constant/orderStatus";
import { COLORS } from "@/constant/theme";
import { formatDateTime } from "@/utils/date";
import { formatDate } from "@/utils/shipping";

const SIZE = 36;
const PAD = 10;

export default function TrackTimeline({ status, history = [], estimatedDelivery }) {
    const idx = STEPS.indexOf(status);
    const last = STEPS.length - 1;
    const at = Object.fromEntries(history.map((h) => [h.status, h.at]));

    return (
        <View>
            {STEPS.map((key, i) => {
                const cfg = ORDER_STATUS[key];
                const Icon = cfg.icon;
                const reached = i <= idx;
                const finished = reached && (i < idx || idx === last);
                const current = reached && !finished;
                const date = at[key]
                    ? formatDateTime(at[key])
                    : key === "delivered" && estimatedDelivery
                        ? `Attendu : ${formatDate(new Date(estimatedDelivery))}`
                        : null;

                return (
                    <View key={key}>
                        <View
                            style={[
                                { flexDirection: "row", alignItems: "center", gap: 14, padding: PAD, borderRadius: 12 },
                                current && { backgroundColor: TONES.main.bg },
                            ]}
                        >
                            <View
                                style={{
                                    width: SIZE,
                                    height: SIZE,
                                    borderRadius: SIZE / 2,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: reached ? COLORS.orange : COLORS.white,
                                    borderWidth: reached ? 0 : 1,
                                    borderColor: COLORS.border,
                                }}
                            >
                                {finished
                                    ? <Check size={18} color="#fff" strokeWidth={3} />
                                    : <Icon size={18} color={reached ? "#fff" : "#9CA3AF"} />}
                            </View>
                            <View style={MAINS.field}>
                                <Text style={MAINS.h4}>{cfg.label}</Text>
                                {!!date && <Text style={MAINS.span}>{date}</Text>}
                            </View>
                        </View>

                        {i < last && (
                            <View
                                style={{
                                    width: 2,
                                    height: 16,
                                    marginLeft: PAD + SIZE / 2 - 1,
                                    backgroundColor: i < idx ? COLORS.orange : COLORS.border,
                                }}
                            />
                        )}
                    </View>
                );
            })}
        </View>
    );
}